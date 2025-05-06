
import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.1.0";

const openAIApiKey = Deno.env.get('OPENAI_API_KEY');
const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface NoteGenerationRequest {
  patientId: string;
  noteType: string;
  templateData?: {
    conditions?: string[];
    medications?: string[];
    vitals?: Record<string, string>;
    labResults?: Record<string, string>;
  };
  saveToDatabase?: boolean;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  // Check if we have the OpenAI API key
  if (!openAIApiKey) {
    return new Response(
      JSON.stringify({ error: 'OpenAI API key is not configured' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  try {
    console.log("Edge function called: generate-clinical-note");
    const requestData = await req.json();
    
    // Handle direct FHIR input if provided
    if (requestData.fhirBundle) {
      return await handleFhirBundleRequest(requestData, req);
    }
    
    // Continue with standard request handling
    const { patientId, noteType, templateData, saveToDatabase = true } = requestData as NoteGenerationRequest;
    
    if (!patientId || !noteType) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: patientId and noteType' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`Generating note of type: ${noteType} for patient: ${patientId}`);
    
    // Create a Supabase client for fetching patient data
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    
    // Fetch patient details
    const { data: patient, error: patientError } = await supabase
      .from('patients')
      .select('*')
      .eq('id', patientId)
      .single();
    
    if (patientError) {
      console.error('Error fetching patient:', patientError);
      return new Response(
        JSON.stringify({ error: `Failed to fetch patient: ${patientError.message}` }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`Patient found: ${patient.first_name} ${patient.last_name}`);

    // Fetch conditions if not provided
    let conditions = templateData?.conditions || [];
    if (conditions.length === 0) {
      const { data: conditionsData } = await supabase
        .from('conditions')
        .select('name, status')
        .eq('patient_id', patientId);
      
      conditions = conditionsData?.map(c => `${c.name} (${c.status})`) || [];
    }

    // Fetch medications if not provided
    let medications = templateData?.medications || [];
    if (medications.length === 0) {
      const { data: medicationsData } = await supabase
        .from('medications')
        .select('name, dosage, frequency')
        .eq('patient_id', patientId)
        .eq('active', true);
      
      medications = medicationsData?.map(m => `${m.name} ${m.dosage} ${m.frequency}`) || [];
    }

    // Calculate patient age
    const birthDate = new Date(patient.date_of_birth);
    const today = new Date();
    const age = today.getFullYear() - birthDate.getFullYear() - 
      (today.getMonth() < birthDate.getMonth() || 
      (today.getMonth() === birthDate.getMonth() && today.getDate() < birthDate.getDate()) ? 1 : 0);
    
    // Format patient info for prompting
    const patientInfo = {
      name: `${patient.first_name} ${patient.last_name}`,
      age,
      gender: patient.gender,
      conditions,
      medications,
      vitals: templateData?.vitals || {
        "BP": "120/80",
        "HR": "72",
        "RR": "16",
        "Temp": "98.6°F",
        "SpO2": "98%"
      },
      labResults: templateData?.labResults
    };

    console.log("Patient data prepared for OpenAI", JSON.stringify(patientInfo));

    // Create the system prompt based on note type
    const systemPrompt = getSystemPromptForNoteType(noteType, patientInfo);

    console.log("Sending request to OpenAI");
    
    // Generate the note using OpenAI
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openAIApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `Generate a realistic ${noteType} for ${patientInfo.name}.` }
        ],
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('OpenAI API error:', errorData);
      return new Response(
        JSON.stringify({ error: `OpenAI API error: ${errorData.error?.message || 'Unknown error'}` }),
        { status: response.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const data = await response.json();
    console.log("Received response from OpenAI");
    
    const generatedNote = data.choices[0].message.content;

    // Create a title for the note
    let title = `${noteType} - ${new Date().toLocaleDateString()}`;
    
    if (noteType === 'Discharge Summary') {
      title = `Discharge Summary - ${patientInfo.name}`;
    } else if (noteType === 'Radiology Report') {
      const imagingTypes = ['Chest X-ray', 'MRI Brain', 'CT Abdomen', 'Ultrasound'];
      title = `${imagingTypes[Math.floor(Math.random() * imagingTypes.length)]} Report`;
    } else if (noteType === 'Operative Report') {
      const procedures = ['Appendectomy', 'Cholecystectomy', 'Hernia Repair', 'Knee Arthroscopy'];
      title = `${procedures[Math.floor(Math.random() * procedures.length)]} - Op Report`;
    }

    // Prepare the response object with the generated note
    const noteObject = {
      patient_id: patientId,
      type: noteType,
      title,
      content: generatedNote,
    };

    // Only store the note in the database if requested (default: true)
    if (saveToDatabase) {
      console.log(`Saving note with title: ${title}`);

      // Store the generated note in the database
      const { data: noteData, error: noteError } = await supabase
        .from('medical_notes')
        .insert(noteObject)
        .select()
        .single();

      if (noteError) {
        console.error('Error saving note to database:', noteError);
        return new Response(
          JSON.stringify({ 
            error: `Note generated but failed to save to database: ${noteError.message}`,
            generatedNote  // Return the note anyway so it's not lost
          }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      console.log("Note successfully created and saved to database");

      return new Response(
        JSON.stringify({ success: true, note: noteData }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    } else {
      // Return the generated note without saving to database
      console.log("Note generated but not saved to database (as requested)");
      return new Response(
        JSON.stringify({ success: true, note: noteObject }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

  } catch (error) {
    console.error('Error in generate-clinical-note function:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'An unknown error occurred' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

/**
 * Handle FHIR bundle input for note generation
 */
async function handleFhirBundleRequest(requestData, req) {
  try {
    const { fhirBundle, noteType, saveToDatabase = false } = requestData;
    
    if (!fhirBundle || !noteType) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: fhirBundle and noteType' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    
    console.log('Processing FHIR bundle for note generation');
    
    // Extract patient information from FHIR bundle
    const patientResource = fhirBundle.entry?.find(e => e.resource?.resourceType === 'Patient')?.resource;
    
    if (!patientResource) {
      return new Response(
        JSON.stringify({ error: 'No Patient resource found in FHIR bundle' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    
    // Extract basic patient info
    const firstName = patientResource.name?.[0]?.given?.[0] || '';
    const lastName = patientResource.name?.[0]?.family || '';
    const gender = patientResource.gender || 'unknown';
    const birthDate = patientResource.birthDate;
    
    // Calculate age from birthDate
    const birthDateObj = new Date(birthDate);
    const today = new Date();
    const age = today.getFullYear() - birthDateObj.getFullYear() - 
      (today.getMonth() < birthDateObj.getMonth() || 
      (today.getMonth() === birthDateObj.getMonth() && today.getDate() < birthDateObj.getDate()) ? 1 : 0);
    
    // Extract conditions from FHIR bundle
    const conditionResources = fhirBundle.entry?.filter(e => e.resource?.resourceType === 'Condition') || [];
    const conditions = conditionResources.map(e => {
      const condition = e.resource;
      return `${condition.code?.text || condition.code?.coding?.[0]?.display || 'Unknown condition'} (${condition.clinicalStatus?.coding?.[0]?.code || 'active'})`;
    });
    
    // Extract medications from FHIR bundle
    const medicationResources = fhirBundle.entry?.filter(e => 
      e.resource?.resourceType === 'MedicationRequest' || 
      e.resource?.resourceType === 'MedicationStatement'
    ) || [];
    
    const medications = medicationResources.map(e => {
      const med = e.resource;
      const name = med.medicationCodeableConcept?.text || 
                   med.medicationCodeableConcept?.coding?.[0]?.display || 
                   med.medicationReference?.display ||
                   'Unknown medication';
      const dosage = med.dosageInstruction?.[0]?.text || '';
      const timing = med.dosageInstruction?.[0]?.timing?.code?.text || 
                     med.dosageInstruction?.[0]?.timing?.code?.coding?.[0]?.display || '';
      return `${name} ${dosage} ${timing}`.trim();
    });
    
    // Extract vitals from Observation resources
    const vitalResources = fhirBundle.entry?.filter(e => 
      e.resource?.resourceType === 'Observation' && 
      e.resource?.category?.some(c => c.coding?.some(code => code.code === 'vital-signs'))
    ) || [];
    
    const vitals = {
      "BP": "120/80", // Default values
      "HR": "72",
      "RR": "16",
      "Temp": "98.6°F",
      "SpO2": "98%"
    };
    
    // Update vitals with actual values from FHIR if available
    vitalResources.forEach(v => {
      const vital = v.resource;
      const code = vital.code?.coding?.[0]?.code;
      const value = vital.valueQuantity?.value;
      const unit = vital.valueQuantity?.unit;
      
      if (code && value) {
        // Map LOINC codes to common vital names
        if (code === '8867-4') vitals["HR"] = `${value} ${unit || 'bpm'}`;
        else if (code === '8310-5') vitals["Temp"] = `${value} ${unit || '°F'}`;
        else if (code === '9279-1') vitals["RR"] = `${value} ${unit || '/min'}`;
        else if (code === '2708-6') vitals["SpO2"] = `${value} ${unit || '%'}`;
        else if (code === '85354-9') {
          // Blood pressure
          const systolic = vital.component?.find(c => c.code?.coding?.[0]?.code === '8480-6')?.valueQuantity?.value;
          const diastolic = vital.component?.find(c => c.code?.coding?.[0]?.code === '8462-4')?.valueQuantity?.value;
          if (systolic && diastolic) {
            vitals["BP"] = `${systolic}/${diastolic}`;
          }
        }
      }
    });
    
    // Format patient info for prompting
    const patientInfo = {
      name: `${firstName} ${lastName}`,
      age,
      gender,
      conditions,
      medications,
      vitals,
      labResults: {}
    };
    
    // Extract lab results from Observation resources
    const labResources = fhirBundle.entry?.filter(e => 
      e.resource?.resourceType === 'Observation' && 
      e.resource?.category?.some(c => c.coding?.some(code => code.code === 'laboratory'))
    ) || [];
    
    if (labResources.length > 0) {
      const labResults = {};
      labResources.forEach(lab => {
        const labObs = lab.resource;
        const name = labObs.code?.text || labObs.code?.coding?.[0]?.display || 'Unknown test';
        const value = labObs.valueQuantity ? 
          `${labObs.valueQuantity.value} ${labObs.valueQuantity.unit || ''}` : 
          labObs.valueString || labObs.valueCodeableConcept?.text || 'No result';
        
        labResults[name] = value;
      });
      patientInfo.labResults = labResults;
    }
    
    console.log("Patient data extracted from FHIR bundle", JSON.stringify(patientInfo));
    
    // Create the system prompt based on note type
    const systemPrompt = getSystemPromptForNoteType(noteType, patientInfo);
    
    console.log("Sending request to OpenAI");
    
    // Generate the note using OpenAI
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openAIApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `Generate a realistic ${noteType} for ${patientInfo.name}.` }
        ],
        temperature: 0.7,
      }),
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      console.error('OpenAI API error:', errorData);
      return new Response(
        JSON.stringify({ error: `OpenAI API error: ${errorData.error?.message || 'Unknown error'}` }),
        { status: response.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    
    const data = await response.json();
    console.log("Received response from OpenAI");
    
    const generatedNote = data.choices[0].message.content;
    
    // Create a title for the note
    let title = `${noteType} - ${new Date().toLocaleDateString()}`;
    
    if (noteType === 'Discharge Summary') {
      title = `Discharge Summary - ${patientInfo.name}`;
    } else if (noteType === 'Radiology Report') {
      const imagingTypes = ['Chest X-ray', 'MRI Brain', 'CT Abdomen', 'Ultrasound'];
      title = `${imagingTypes[Math.floor(Math.random() * imagingTypes.length)]} Report`;
    } else if (noteType === 'Operative Report') {
      const procedures = ['Appendectomy', 'Cholecystectomy', 'Hernia Repair', 'Knee Arthroscopy'];
      title = `${procedures[Math.floor(Math.random() * procedures.length)]} - Op Report`;
    }
    
    // Prepare the response object with the generated note
    const noteObject = {
      type: noteType,
      title,
      content: generatedNote,
      fhir_patient_id: patientResource.id,
    };
    
    // Save to database if requested and we have Supabase access
    if (saveToDatabase && supabaseUrl && supabaseServiceKey) {
      console.log("Saving FHIR-generated note to database");
      
      // Create a Supabase client for saving
      const supabase = createClient(supabaseUrl, supabaseServiceKey);
      
      // Check if patient exists or needs to be created
      let patientId;
      const { data: existingPatient } = await supabase
        .from('patients')
        .select('id')
        .eq('mrn', patientResource.id)
        .maybeSingle();
      
      if (existingPatient) {
        patientId = existingPatient.id;
      } else {
        // Create new patient record
        const { data: newPatient, error: patientError } = await supabase
          .from('patients')
          .insert({
            first_name: firstName,
            last_name: lastName,
            gender: gender,
            date_of_birth: birthDate,
            mrn: patientResource.id
          })
          .select()
          .single();
        
        if (patientError) {
          console.error('Error creating patient record:', patientError);
          return new Response(
            JSON.stringify({ 
              error: `Note generated but failed to create patient: ${patientError.message}`,
              generatedNote, // Return the note anyway
              noteObject
            }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
        
        patientId = newPatient.id;
      }
      
      // Store the generated note with the patient ID
      const { data: noteData, error: noteError } = await supabase
        .from('medical_notes')
        .insert({
          ...noteObject,
          patient_id: patientId
        })
        .select()
        .single();
      
      if (noteError) {
        console.error('Error saving note to database:', noteError);
        return new Response(
          JSON.stringify({ 
            error: `Note generated but failed to save to database: ${noteError.message}`,
            generatedNote,  // Return the note anyway so it's not lost
            noteObject
          }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      console.log("Note successfully created and saved to database");
      return new Response(
        JSON.stringify({ success: true, note: noteData }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    } else {
      // Return the generated note without saving to database
      console.log("Note generated from FHIR but not saved to database");
      return new Response(
        JSON.stringify({ success: true, note: noteObject }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    
  } catch (error) {
    console.error('Error processing FHIR bundle:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'An error occurred processing the FHIR bundle' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
}

function getSystemPromptForNoteType(noteType: string, patientInfo: any): string {
  const commonInstructions = `
  You are an experienced healthcare provider writing clinical notes. Your task is to generate a realistic, detailed ${noteType} for a patient named ${patientInfo.name}, a ${patientInfo.age}-year-old ${patientInfo.gender.toLowerCase()}.

  Patient information:
  - Conditions: ${patientInfo.conditions.join(', ') || 'None documented'}
  - Current medications: ${patientInfo.medications.join(', ') || 'None'}
  - Recent vitals: ${Object.entries(patientInfo.vitals).map(([key, value]) => `${key}: ${value}`).join(', ')}
  ${patientInfo.labResults ? `- Recent labs: ${Object.entries(patientInfo.labResults).map(([key, value]) => `${key}: ${value}`).join(', ')}` : ''}

  Please:
  - Use appropriate medical abbreviations (pt, c/o, Dx, Rx, etc.) and telegraphic style in some sections
  - Include realistic details that would be written by a busy clinician
  - Vary thoroughness and writing style as if written by real clinical staff
  - Make it look authentic with occasional typos or common shorthand
  `;

  switch (noteType) {
    case 'SOAP Note':
      return `${commonInstructions}
      Structure your note with the following sections:
      - S (Subjective): Patient's reported symptoms, concerns, and history
      - O (Objective): Vital signs, physical exam findings, lab/test results
      - A (Assessment): Diagnosis or differential diagnoses 
      - P (Plan): Treatment plan, medications, follow-up instructions

      Be concise but thorough, as if you're documenting a routine follow-up visit.`;

    case 'Progress Note':
      return `${commonInstructions}
      Structure your note to include:
      - Brief patient identification and reason for hospitalization/follow-up
      - Subjective: Current symptoms and patient's statements
      - Objective: Current vital signs, exam findings, lab results
      - Assessment: Current status of diagnoses
      - Plan: Next steps in treatment

      Keep it brief and focused on changes in the patient's condition.`;

    case 'H&P': // History and Physical
      return `${commonInstructions}
      Structure your note to include:
      - Chief Complaint (CC): Brief statement of the reason for visit
      - History of Present Illness (HPI): Detailed chronological description
      - Past Medical History (PMH)
      - Past Surgical History (PSH)
      - Medications
      - Allergies
      - Social History
      - Family History
      - Review of Systems (ROS): Comprehensive review
      - Physical Examination: Detailed findings by body system
      - Assessment/Impression
      - Plan

      This should be a comprehensive initial evaluation document.`;

    case 'Discharge Summary':
      return `${commonInstructions}
      Structure your note to include:
      - Date of Admission and Discharge
      - Admission Diagnosis
      - Discharge Diagnosis
      - Brief History and Hospital Course
      - Significant Findings
      - Procedures Performed
      - Consultations
      - Discharge Medications
      - Discharge Instructions
      - Follow-up Care

      This document should summarize the entire hospital stay.`;

    case 'Radiology Report':
      return `${commonInstructions}
      Structure your note to include:
      - Clinical History/Indication
      - Technique
      - Findings: Detailed description of observations
      - Impression: Summary assessment of findings

      Be precise and use appropriate anatomical terminology.`;

    case 'Operative Report':
      return `${commonInstructions}
      Structure your note to include:
      - Preoperative Diagnosis
      - Postoperative Diagnosis
      - Procedure Performed
      - Surgeon and Assistants
      - Anesthesia
      - Estimated Blood Loss
      - Specimens
      - Complications
      - Detailed Description of Procedure
      - Disposition

      Use technical surgical terminology and describe the procedure step by step.`;

    case 'Consultation Note':
      return `${commonInstructions}
      Structure your note to include:
      - Reason for Consultation
      - History of Present Illness
      - Relevant Past Medical History
      - Findings on Examination
      - Results of Additional Testing
      - Assessment/Impression
      - Recommendations

      Be thorough in your assessment and clear in your recommendations to the referring provider.`;

    case 'Echocardiogram Report':
      return `${commonInstructions}
      Structure your note to include:
      - Indication
      - Technical Quality
      - Left Ventricle: Size, wall thickness, systolic function (include EF%)
      - Right Ventricle: Size and function
      - Atrial Sizes
      - Valves: Mitral, Aortic, Tricuspid, Pulmonic (structure and function)
      - Great Vessels
      - Pericardium
      - Impression

      Include appropriate measurements and use standard cardiac terminology.`;

    default:
      return commonInstructions;
  }
}
