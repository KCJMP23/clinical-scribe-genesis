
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
    const { patientId, noteType, templateData } = await req.json() as NoteGenerationRequest;
    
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

    console.log(`Saving note with title: ${title}`);

    // Store the generated note in the database
    const { data: noteData, error: noteError } = await supabase
      .from('medical_notes')
      .insert({
        patient_id: patientId,
        type: noteType,
        title,
        content: generatedNote,
      })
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

  } catch (error) {
    console.error('Error in generate-clinical-note function:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'An unknown error occurred' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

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
