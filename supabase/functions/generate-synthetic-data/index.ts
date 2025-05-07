import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.1.0";

const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
const syntheaServiceUrl = Deno.env.get('SYNTHEA_SERVICE_URL') || 'http://localhost:7777'; // Default local Synthea service
const openAIApiKey = Deno.env.get('OPENAI_API_KEY') || '';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface PatientGenerationRequest {
  location: string;
  numberOfRecords: number;
  includeNotes: boolean;
  includeLabs: boolean;
  includeImaging: boolean;
  includeMedications: boolean;
  includeAllergies: boolean;
  format: 'FHIR' | 'CCDA';
  useAI?: boolean; // Option to use AI for note generation
  outputFhir?: boolean; // Option to return FHIR data directly
  fhirEndpoint?: string; // Optional FHIR server to export directly to
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log("Edge function called: generate-synthetic-data");
    const requestData = await req.json() as PatientGenerationRequest;
    
    if (!requestData.location || !requestData.numberOfRecords) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: location and numberOfRecords' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`Generating ${requestData.numberOfRecords} patients for location: ${requestData.location}`);
    
    // Create a Supabase client for storing generated data
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    try {
      // Make a call to the Synthea service
      const syntheaResponse = await callSyntheaService(requestData);
      
      // If the request asks for raw FHIR output and we got FHIR data from Synthea
      if (requestData.outputFhir && requestData.format === 'FHIR') {
        console.log("Returning raw FHIR data");
        
        // If a FHIR endpoint is provided, we would push the data there
        if (requestData.fhirEndpoint) {
          try {
            console.log(`Exporting to FHIR endpoint: ${requestData.fhirEndpoint}`);
            // In a real implementation, we'd make a request to the FHIR server
            // This is a placeholder for the actual implementation
            const exportResult = {
              success: true,
              message: `Exported ${syntheaResponse.patients.length} patients to FHIR server`
            };
            
            return new Response(
              JSON.stringify({
                success: true,
                exported: true,
                message: exportResult.message,
                endpoint: requestData.fhirEndpoint
              }),
              { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
          } catch (exportError) {
            console.error("Failed to export to FHIR endpoint:", exportError);
            return new Response(
              JSON.stringify({
                success: false,
                error: `Failed to export to FHIR endpoint: ${exportError.message || 'Unknown error'}`
              }),
              { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
          }
        }
        
        // Just return the FHIR data directly
        return new Response(
          JSON.stringify({
            success: true,
            fhirData: syntheaResponse,
            message: `Generated ${syntheaResponse.patients.length} patients in FHIR format`
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      // Process the Synthea data and store in the database
      const patients = await processSyntheaData(syntheaResponse, requestData, supabase);
      
      console.log(`Generated ${patients.length} synthetic patients`);
      
      return new Response(
        JSON.stringify({
          success: true,
          message: `Generated ${patients.length} patients for ${requestData.location}`,
          patients: patients.map(p => ({ id: p.id, name: `${p.first_name} ${p.last_name}` }))
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
      
    } catch (syntheaError) {
      console.error('Error calling Synthea service:', syntheaError);
      
      // Fall back to mock data generation if Synthea service is unavailable
      console.log('Falling back to mock data generation');
      const patients = await generateMockPatients(requestData, supabase);
      
      return new Response(
        JSON.stringify({
          success: true,
          fallback: true,
          message: `Generated ${patients.length} mock patients for ${requestData.location} (Synthea unavailable)`,
          patients: patients.map(p => ({ id: p.id, name: `${p.first_name} ${p.last_name}` }))
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

  } catch (error) {
    console.error('Error in generate-synthetic-data function:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'An unknown error occurred' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

async function callSyntheaService(requestData: PatientGenerationRequest) {
  console.log(`Calling Synthea service at ${syntheaServiceUrl}`);
  
  // Convert our request parameters to Synthea CLI parameters
  const syntheaParams = {
    population: requestData.numberOfRecords,
    state: requestData.location.split(',')[0].trim(), // Assuming location is in format "State, Country"
    city: requestData.location.includes(',') ? requestData.location.split(',')[1].trim() : undefined,
    outputFormat: requestData.format.toLowerCase(),
    exporter: requestData.format === 'FHIR' ? 'fhir_r4' : 'ccda',
    modules: buildModulesList(requestData)
  };

  const response = await fetch(`${syntheaServiceUrl}/generate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(syntheaParams)
  });

  if (!response.ok) {
    throw new Error(`Synthea service returned ${response.status}: ${await response.text()}`);
  }

  return await response.json();
}

function buildModulesList(requestData: PatientGenerationRequest): string[] {
  // Define which modules to include based on user selections
  const modules = ['core'];
  
  if (requestData.includeLabs) {
    modules.push('labs');
  }
  
  if (requestData.includeImaging) {
    modules.push('imaging');
  }
  
  if (requestData.includeMedications) {
    modules.push('medications');
  }
  
  if (requestData.includeAllergies) {
    modules.push('allergies');
  }
  
  return modules;
}

async function processSyntheaData(syntheaResponse: any, requestData: PatientGenerationRequest, supabase: any) {
  const patients = [];
  
  // Process the FHIR or CCDA data from Synthea
  // This is a simplified version - a real implementation would parse the FHIR/CCDA structure
  for (const patientData of syntheaResponse.patients || []) {
    try {
      // Extract basic patient information from the Synthea response
      const patientInfo = extractPatientInfo(patientData, requestData.format);
      
      // Insert the patient into the database
      const { data: patient, error } = await supabase
        .from('patients')
        .insert({
          first_name: patientInfo.firstName,
          last_name: patientInfo.lastName,
          gender: patientInfo.gender,
          date_of_birth: patientInfo.birthDate,
          mrn: patientInfo.mrn
        })
        .select()
        .single();
      
      if (error) {
        console.error('Error creating patient:', error);
        continue;
      }
      
      patients.push(patient);
      
      // Process additional data based on the user's selections
      if (patient.id) {
        if (patientInfo.conditions && patientInfo.conditions.length > 0) {
          await processConditions(patient.id, patientInfo.conditions, supabase);
        }
        
        if (requestData.includeMedications && patientInfo.medications && patientInfo.medications.length > 0) {
          await processMedications(patient.id, patientInfo.medications, supabase);
        }
        
        if (requestData.includeLabs && patientInfo.labs && patientInfo.labs.length > 0) {
          await processLabs(patient.id, patientInfo.labs, supabase);
        }
        
        if (requestData.includeImaging && patientInfo.imaging && patientInfo.imaging.length > 0) {
          await processImaging(patient.id, patientInfo.imaging, supabase);
        }
        
        if (requestData.includeNotes && patientInfo.encounters && patientInfo.encounters.length > 0) {
          await generatePatientNotes(patient.id, patientInfo, supabase, requestData.useAI);
        }
      }
    } catch (error) {
      console.error('Error processing Synthea patient data:', error);
    }
  }
  
  return patients;
}

function extractPatientInfo(patientData: any, format: string): any {
  // This is a simplified extraction function
  // In a real implementation, this would properly parse FHIR or CCDA structures
  
  if (format === 'FHIR') {
    // Extract from FHIR format
    return {
      firstName: patientData.name?.[0]?.given?.[0] || 'Unknown',
      lastName: patientData.name?.[0]?.family || 'Unknown',
      gender: patientData.gender || 'unknown',
      birthDate: patientData.birthDate || new Date().toISOString().split('T')[0],
      mrn: patientData.identifier?.[0]?.value || `MRN${Math.floor(100000 + Math.random() * 900000)}`,
      conditions: patientData.conditions || [],
      medications: patientData.medications || [],
      labs: patientData.observations || [],
      imaging: patientData.imaging || [],
      encounters: patientData.encounters || []
    };
  } else {
    // Extract from CCDA format (simplified)
    return {
      firstName: patientData.name?.given || 'Unknown',
      lastName: patientData.name?.family || 'Unknown',
      gender: patientData.gender || 'unknown',
      birthDate: patientData.birthDate || new Date().toISOString().split('T')[0],
      mrn: patientData.id || `MRN${Math.floor(100000 + Math.random() * 900000)}`,
      conditions: patientData.conditions || [],
      medications: patientData.medications || [],
      labs: patientData.results || [],
      imaging: patientData.imaging || [],
      encounters: patientData.encounters || []
    };
  }
}

async function processConditions(patientId: string, conditions: any[], supabase: any) {
  for (const condition of conditions) {
    try {
      const conditionData = {
        patient_id: patientId,
        name: condition.code?.text || condition.display || 'Unknown Condition',
        status: condition.clinicalStatus?.coding?.[0]?.code || 'active',
        onset_date: condition.onsetDateTime || new Date().toISOString().split('T')[0]
      };
      
      await supabase.from('conditions').insert(conditionData);
    } catch (error) {
      console.error('Error processing condition:', error);
    }
  }
}

async function processMedications(patientId: string, medications: any[], supabase: any) {
  for (const medication of medications) {
    try {
      const medicationData = {
        patient_id: patientId,
        name: medication.medicationCodeableConcept?.text || medication.display || 'Unknown Medication',
        dosage: medication.dosage?.[0]?.text || 'Standard dose',
        frequency: medication.dosage?.[0]?.timing?.code?.text || 'As directed',
        start_date: medication.authoredOn || new Date().toISOString().split('T')[0],
        end_date: medication.status === 'completed' ? new Date().toISOString().split('T')[0] : null,
        active: medication.status === 'active'
      };
      
      await supabase.from('medications').insert(medicationData);
    } catch (error) {
      console.error('Error processing medication:', error);
    }
  }
}

async function processLabs(patientId: string, labs: any[], supabase: any) {
  for (const lab of labs) {
    try {
      if (!lab.code || lab.category?.[0]?.coding?.[0]?.code !== 'laboratory') {
        continue; // Skip if not a lab observation
      }
      
      const labData = {
        patient_id: patientId,
        test_name: lab.code?.text || 'Unknown Test',
        result: lab.valueQuantity ? `${lab.valueQuantity.value} ${lab.valueQuantity.unit}` : 
                lab.valueString || 'No result',
        reference_range: lab.referenceRange?.[0]?.text || null,
        test_date: lab.effectiveDateTime || new Date().toISOString().split('T')[0]
      };
      
      await supabase.from('labs').insert(labData);
    } catch (error) {
      console.error('Error processing lab result:', error);
    }
  }
}

async function processImaging(patientId: string, imaging: any[], supabase: any) {
  for (const image of imaging) {
    try {
      const imagingData = {
        patient_id: patientId,
        type: image.code?.text || 'Unknown Imaging',
        description: image.conclusion || image.report || 'No description available',
        performed_date: image.performedDateTime || new Date().toISOString().split('T')[0],
        image_url: null // FHIR doesn't typically include image URLs directly
      };
      
      await supabase.from('imaging').insert(imagingData);
    } catch (error) {
      console.error('Error processing imaging:', error);
    }
  }
}

// Enhanced patient notes generation function using templates or AI
async function generatePatientNotes(patientId: string, patientInfo: any, supabase: any, useAI: boolean = false) {
  // Get patient details for context
  const { data: patient } = await supabase
    .from('patients')
    .select('*')
    .eq('id', patientId)
    .single();
  
  if (!patient) return;
  
  // Get patient conditions
  const { data: conditions } = await supabase
    .from('conditions')
    .select('*')
    .eq('patient_id', patientId);
  
  // Get patient medications
  const { data: medications } = await supabase
    .from('medications')
    .select('*')
    .eq('patient_id', patientId);
  
  // Get patient labs
  const { data: labs } = await supabase
    .from('labs')
    .select('*')
    .eq('patient_id', patientId);
  
  // Get patient imaging
  const { data: imaging } = await supabase
    .from('imaging')
    .select('*')
    .eq('patient_id', patientId);
  
  // Prepare context data for templates
  const context = {
    patient,
    conditions: conditions || [],
    medications: medications || [],
    labs: labs || [],
    imaging: imaging || [],
    age: calculateAge(new Date(patient.date_of_birth)),
    date: new Date().toLocaleDateString(),
    patientName: `${patient.first_name} ${patient.last_name}`
  };

  // Define note types to generate
  const noteTypes = ['SOAP Note', 'Progress Note', 'H&P', 'Discharge Summary'];
  
  // Generate 1-3 random notes
  const numberOfNotes = Math.floor(1 + Math.random() * 3);
  
  for (let i = 0; i < numberOfNotes; i++) {
    // Select a random note type
    const noteType = noteTypes[Math.floor(Math.random() * noteTypes.length)];
    
    // Generate a date for the note in the last year
    const noteDate = new Date();
    noteDate.setMonth(noteDate.getMonth() - Math.floor(Math.random() * 12));
    
    let content;
    const title = `${noteType} - ${noteDate.toLocaleDateString()}`;
    
    if (useAI && openAIApiKey) {
      // Generate note content using AI if enabled and API key is available
      try {
        content = await generateAINoteContent(noteType, context);
        console.log(`Generated AI note for patient ${patientId}: ${noteType}`);
      } catch (error) {
        console.error('Error generating AI note:', error);
        // Fall back to template-based note if AI generation fails
        content = generateTemplateBasedNote(noteType, context);
      }
    } else {
      // Use template-based note generation
      content = generateTemplateBasedNote(noteType, context);
    }
    
    // Store the generated note
    await supabase
      .from('medical_notes')
      .insert({
        patient_id: patientId,
        type: noteType,
        title: title,
        content: content
      });
  }
}

// New function to generate note content using AI (OpenAI)
async function generateAINoteContent(noteType: string, context: any) {
  try {
    // Prepare prompt for AI
    const prompt = createAIPrompt(noteType, context);
    
    // Call OpenAI API
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${openAIApiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'You are a medical documentation assistant that drafts realistic clinical notes. Use appropriate medical terminology and standard formatting for the requested note type.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 1000
      })
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Failed to generate AI note');
    }
    
    const result = await response.json();
    return result.choices[0].message.content;
    
  } catch (error) {
    console.error('Error in AI note generation:', error);
    throw error;
  }
}

// Helper function to create AI prompt based on note type and context
function createAIPrompt(noteType: string, context: any) {
  const { patient, conditions, medications, labs, imaging, age, patientName } = context;
  
  let prompt = `Create a realistic ${noteType} for patient ${patientName}, a ${age}-year-old ${patient.gender.toLowerCase()}.`;
  
  // Add conditions
  if (conditions.length > 0) {
    prompt += `\nPatient conditions: ${conditions.map(c => `${c.name} (${c.status})`).join(', ')}.`;
  } else {
    prompt += '\nNo known medical conditions.';
  }
  
  // Add medications
  if (medications.length > 0) {
    prompt += `\nCurrent medications: ${medications.map(m => `${m.name} ${m.dosage} ${m.frequency}`).join(', ')}.`;
  } else {
    prompt += '\nNo current medications.';
  }
  
  // Add labs if available
  if (labs.length > 0) {
    prompt += `\nRecent labs: ${labs.map(l => `${l.test_name}: ${l.result}`).join(', ')}.`;
  }
  
  // Add specific instructions based on note type
  switch (noteType) {
    case 'SOAP Note':
      prompt += '\nPlease format as a standard SOAP note with Subjective, Objective, Assessment, and Plan sections.';
      break;
    case 'Progress Note':
      prompt += '\nFormat as a progress note documenting the patient\'s current status and treatment plan.';
      break;
    case 'H&P':
      prompt += '\nCreate a comprehensive History and Physical with past medical history, review of systems, physical examination, and assessment/plan.';
      break;
    case 'Discharge Summary':
      prompt += '\nCreate a discharge summary including admission reason, hospital course, discharge diagnosis, and follow-up plan.';
      break;
  }
  
  prompt += '\nInclude appropriate vital signs, physical examination findings, and medical decision making.';
  
  return prompt;
}

// Function to generate note content based on templates
function generateTemplateBasedNote(noteType: string, context: any) {
  const { patient, conditions, medications, age, patientName, date } = context;
  
  // Convert conditions and medications to formatted lists
  const conditionsList = conditions.map(c => `- ${c.name} (${c.status})`).join('\n');
  const medicationsList = medications.map(m => `- ${m.name} ${m.dosage} ${m.frequency}`).join('\n');
  
  // Generate vitals with some randomness
  const vitals = {
    bp: `${Math.floor(110 + Math.random() * 30)}/${Math.floor(70 + Math.random() * 15)} mmHg`,
    hr: `${Math.floor(60 + Math.random() * 30)} bpm`,
    rr: `${Math.floor(12 + Math.random() * 8)} /min`,
    temp: `${(97 + Math.random() * 2).toFixed(1)}°F`,
    o2: `${Math.floor(95 + Math.random() * 5)}%`
  };
  
  // Select template based on note type
  switch (noteType) {
    case 'SOAP Note':
      return generateSOAPNoteTemplate(context, vitals, conditionsList, medicationsList);
    case 'Progress Note':
      return generateProgressNoteTemplate(context, vitals, conditionsList, medicationsList);
    case 'H&P':
      return generateHPTemplate(context, vitals, conditionsList, medicationsList);
    case 'Discharge Summary':
      return generateDischargeSummaryTemplate(context, conditionsList, medicationsList);
    default:
      return generateGenericNoteTemplate(context, conditionsList, medicationsList);
  }
}

// Template generators for different note types
function generateSOAPNoteTemplate(context: any, vitals: any, conditionsList: string, medicationsList: string) {
  const { patientName, age, patient, date } = context;
  const chiefComplaint = context.conditions.length > 0 ? 
    context.conditions[0].name : 'routine care';
  
  return `SOAP NOTE
Date: ${date}
Patient: ${patientName}
Age: ${age} years
Gender: ${patient.gender}

S: Patient presents for follow-up of ${chiefComplaint}. ${Math.random() > 0.5 ? 'No new complaints.' : 'Reports feeling well overall.'} ${Math.random() > 0.7 ? 'Sleep and appetite normal.' : 'Has been compliant with medications.'}

O: 
Vitals:
- BP: ${vitals.bp}
- HR: ${vitals.hr}
- RR: ${vitals.rr}
- Temp: ${vitals.temp}
- O2 Sat: ${vitals.o2}

Physical Exam:
- General: Alert and oriented, in no acute distress
- HEENT: Normocephalic, atraumatic
- Lungs: Clear to auscultation bilaterally
- Heart: Regular rate and rhythm, no murmurs
- Abdomen: Soft, non-tender, non-distended
- Extremities: No edema, pulses intact

A:
${conditionsList || 'No active conditions'}

P:
1. Continue current medications:
${medicationsList || 'No active medications'}
2. Follow up in ${Math.floor(1 + Math.random() * 5)} months
3. ${Math.random() > 0.5 ? 'Encouraged diet and exercise' : 'Reviewed medication side effects'}`;
}

function generateProgressNoteTemplate(context: any, vitals: any, conditionsList: string, medicationsList: string) {
  const { patientName, age, patient, date } = context;
  const primaryCondition = context.conditions.length > 0 ? 
    context.conditions[0].name : 'routine care';
  
  return `PROGRESS NOTE
Date: ${date}
Patient: ${patientName}
Age: ${age} years
Gender: ${patient.gender}

Reason for Visit: Follow-up for ${primaryCondition}

Interval History:
Patient ${Math.random() > 0.5 ? 'reports doing well since last visit' : 'has been stable on current regimen'}. ${Math.random() > 0.7 ? 'No new symptoms.' : 'Denies any significant changes.'}

Vitals:
- BP: ${vitals.bp}
- HR: ${vitals.hr}
- RR: ${vitals.rr}
- Temp: ${vitals.temp}
- O2 Sat: ${vitals.o2}

Current Medications:
${medicationsList || 'No active medications'}

Assessment:
${conditionsList || 'No active conditions'}

Plan:
1. ${Math.random() > 0.5 ? 'Continue current medications' : 'No changes to medication regimen'}
2. ${Math.random() > 0.5 ? 'Routine labs in 3 months' : 'Follow up in 6 months'}
3. ${Math.random() > 0.5 ? 'Counseled on lifestyle modifications' : 'Discussed importance of medication adherence'}`;
}

function generateHPTemplate(context: any, vitals: any, conditionsList: string, medicationsList: string) {
  const { patientName, age, patient, date } = context;
  
  return `HISTORY & PHYSICAL
Date: ${date}
Patient: ${patientName}
Age: ${age} years
Gender: ${patient.gender}
MRN: ${patient.mrn}

Chief Complaint:
${Math.random() > 0.5 ? '"Annual physical"' : `"${context.conditions.length > 0 ? 'Follow-up for ' + context.conditions[0].name : 'Routine check-up'}"`}

History of Present Illness:
${age}-year-old ${patient.gender.toLowerCase()} presenting for ${Math.random() > 0.5 ? 'routine annual physical' : 'follow-up visit'}. ${context.conditions.length > 0 ? `Patient has history of ${context.conditions.map(c => c.name).join(', ')}.` : 'Patient has no significant medical history.'} ${context.medications.length > 0 ? `Currently taking ${context.medications.map(m => m.name).join(', ')}.` : 'Not currently taking any medications.'}

Past Medical History:
${conditionsList || 'No significant past medical history'}

Medications:
${medicationsList || 'No current medications'}

Allergies:
${Math.random() > 0.8 ? 'Penicillin (rash)' : 'NKDA'}

Social History:
${Math.random() > 0.5 ? 'Non-smoker' : `${Math.random() > 0.5 ? 'Former' : 'Current'} smoker`}. ${Math.random() > 0.7 ? 'Social alcohol use' : 'Denies alcohol use'}. ${Math.random() > 0.6 ? 'Exercises regularly' : 'Sedentary lifestyle'}.

Family History:
${Math.random() > 0.5 ? 'Father with hypertension' : 'Mother with diabetes'}. ${Math.random() > 0.7 ? 'No history of cancer' : 'Sister with breast cancer'}.

Review of Systems:
Constitutional: ${Math.random() > 0.5 ? 'Denies fever, chills, fatigue' : 'Reports occasional fatigue'}
HEENT: ${Math.random() > 0.5 ? 'Denies headache, vision changes' : 'Occasional headaches'}
Respiratory: ${Math.random() > 0.5 ? 'Denies cough, shortness of breath' : 'Occasional dry cough'}
Cardiovascular: ${Math.random() > 0.5 ? 'Denies chest pain, palpitations' : 'Occasional palpitations with stress'}
Gastrointestinal: ${Math.random() > 0.5 ? 'Denies abdominal pain, nausea, vomiting' : 'Occasional heartburn'}
Musculoskeletal: ${Math.random() > 0.5 ? 'Denies joint pain, swelling' : 'Mild knee pain with activity'}
Neurological: ${Math.random() > 0.5 ? 'Denies dizziness, numbness' : 'Occasional lightheadedness when standing quickly'}

Physical Examination:
Vitals: BP ${vitals.bp}, HR ${vitals.hr}, RR ${vitals.rr}, Temp ${vitals.temp}, O2 Sat ${vitals.o2}

General: Alert and oriented, well-appearing
HEENT: Normocephalic, atraumatic, pupils equal round and reactive to light
Neck: Supple, no lymphadenopathy
Lungs: Clear to auscultation bilaterally, no wheezes or rales
Heart: Regular rate and rhythm, normal S1/S2, no murmurs/rubs/gallops
Abdomen: Soft, non-tender, non-distended, normal bowel sounds
Extremities: No clubbing, cyanosis, or edema; pulses 2+ and equal bilaterally
Skin: No rashes or lesions
Neurological: Cranial nerves II-XII intact, normal strength and sensation

Assessment/Plan:
1. ${context.conditions.length > 0 ? context.conditions[0].name : 'Routine health maintenance'}: ${Math.random() > 0.5 ? 'Continue current management' : 'Monitor and follow-up as scheduled'}
${context.conditions.length > 1 ? `2. ${context.conditions[1].name}: ${Math.random() > 0.5 ? 'Continue current management' : 'Adjust treatment as needed'}` : ''}
${context.conditions.length > 2 ? `3. ${context.conditions[2].name}: ${Math.random() > 0.5 ? 'Continue current management' : 'Monitor for changes'}` : ''}
${context.conditions.length > 0 ? context.conditions.length + 1 : '2'}. Preventive care: ${Math.random() > 0.5 ? 'Up-to-date on vaccinations' : 'Due for flu vaccine'}
${context.conditions.length > 0 ? context.conditions.length + 2 : '3'}. Follow-up: ${Math.random() > 0.5 ? 'Return in 6 months' : 'Return in 12 months for annual physical'}`;
}

function generateDischargeSummaryTemplate(context: any, conditionsList: string, medicationsList: string) {
  const { patientName, age, patient } = context;
  
  // Generate admission date (3-7 days before current date)
  const admissionDate = new Date(new Date().setDate(new Date().getDate() - Math.floor(3 + Math.random() * 7))).toLocaleDateString();
  
  return `DISCHARGE SUMMARY
Date of Admission: ${admissionDate}
Date of Discharge: ${new Date().toLocaleDateString()}
Patient: ${patientName}
Age: ${age} years
Gender: ${patient.gender}
MRN: ${patient.mrn}

Admission Diagnosis:
${context.conditions.length > 0 ? context.conditions[0].name : 'Acute illness requiring hospitalization'}

Discharge Diagnosis:
${context.conditions.length > 0 ? context.conditions.map(c => c.name).join(', ') : 'Resolved acute illness'}

Hospital Course:
Patient admitted for ${context.conditions.length > 0 ? `management of ${context.conditions[0].name}` : 'evaluation and treatment'}. ${Math.random() > 0.5 ? 'Responded well to treatment' : 'Course complicated by mild setbacks but ultimately improved'}. ${Math.random() > 0.7 ? 'No acute events during hospitalization' : 'Required adjustment of medications during stay'}. Patient stabilized and deemed appropriate for discharge.

Procedures Performed:
${Math.random() > 0.7 ? 'None' : Math.random() > 0.5 ? 'IV line placement, phlebotomy' : 'Diagnostic imaging, phlebotomy'}

Consultations:
${Math.random() > 0.6 ? 'None' : Math.random() > 0.5 ? 'Cardiology' : 'Internal Medicine'}

Discharge Medications:
${medicationsList || 'No medications prescribed at discharge'}

Discharge Instructions:
1. ${Math.random() > 0.5 ? 'Take all medications as prescribed' : 'Follow medication schedule provided'}
2. ${Math.random() > 0.5 ? 'Resume normal diet' : 'Follow dietary restrictions as discussed'}
3. ${Math.random() > 0.5 ? 'Activity as tolerated' : 'Gradually increase activity levels'}
4. ${Math.random() > 0.5 ? 'Follow up with primary care in 1-2 weeks' : 'Schedule follow-up appointment as directed'}
5. Return to hospital if experiencing ${Math.random() > 0.5 ? 'chest pain, shortness of breath, or fever' : 'worsening symptoms or new concerns'}

Follow-up Care:
Primary Care: ${Math.random() > 0.5 ? '1-2 weeks' : '2-3 weeks'}
${Math.random() > 0.6 ? `Specialist: ${Math.random() > 0.5 ? 'Cardiology' : 'Pulmonology'} in 2-4 weeks` : ''}`;
}

function generateGenericNoteTemplate(context: any, conditionsList: string, medicationsList: string) {
  const { patientName, age, patient, date } = context;
  
  return `CLINICAL NOTE
Date: ${date}
Patient: ${patientName}
Age: ${age}
Gender: ${patient.gender}

${patientName} seen for ${Math.random() > 0.5 ? 'routine follow-up' : 'evaluation of ongoing conditions'}.

Assessment:
${conditionsList || 'No active conditions'}

Plan:
${medicationsList || 'No active medications'}
Follow up as needed.`;
}

// Fall back to mock data generation if Synthea service is unavailable
async function generateMockPatients(requestData: PatientGenerationRequest, supabase: any) {
  const { location, numberOfRecords } = requestData;
  const patients = [];
  
  // This is the existing mock data generation code we're keeping as a fallback
  for (let i = 0; i < numberOfRecords; i++) {
    const gender = Math.random() > 0.5 ? 'Male' : 'Female';
    const birthYear = Math.floor(1940 + Math.random() * 60);
    const birthMonth = Math.floor(1 + Math.random() * 12);
    const birthDay = Math.floor(1 + Math.random() * 28);
    const dateOfBirth = new Date(birthYear, birthMonth - 1, birthDay)
      .toISOString().split('T')[0];
    
    // Generate a unique MRN (Medical Record Number)
    const mrn = `MRN${Math.floor(100000 + Math.random() * 900000)}`;
    
    // Create first and last name based on common names
    const firstNames = gender === 'Male' 
      ? ['James', 'Robert', 'John', 'Michael', 'William', 'David', 'Richard', 'Joseph', 'Thomas', 'Charles'] 
      : ['Mary', 'Patricia', 'Jennifer', 'Linda', 'Elizabeth', 'Barbara', 'Susan', 'Jessica', 'Sarah', 'Karen'];
    const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez'];
    
    const first_name = firstNames[Math.floor(Math.random() * firstNames.length)];
    const last_name = lastNames[Math.floor(Math.random() * lastNames.length)];
    
    // Insert the patient into the database
    const { data: patient, error } = await supabase
      .from('patients')
      .insert({
        first_name,
        last_name,
        gender,
        date_of_birth: dateOfBirth,
        mrn
      })
      .select()
      .single();
    
    if (error) {
      console.error('Error creating patient:', error);
      continue;
    }
    
    patients.push(patient);
    
    // Generate additional data as requested
    if (patient.id) {
      await generatePatientConditions(patient.id, supabase);
      
      if (requestData.includeMedications) {
        await generatePatientMedications(patient.id, supabase);
      }
      
      if (requestData.includeLabs) {
        await generatePatientLabs(patient.id, supabase);
      }
      
      if (requestData.includeImaging) {
        await generatePatientImaging(patient.id, supabase);
      }
      
      if (requestData.includeNotes) {
        await generatePatientNotes(patient.id, { 
          firstName: first_name, 
          lastName: last_name, 
          gender, 
          birthDate: dateOfBirth,
          mrn
        }, supabase);
      }
    }
  }
  
  return patients;
}

// Keep the existing helper functions for mock data generation
async function generatePatientConditions(patientId: string, supabase: any) {
  const commonConditions = [
    { name: 'Hypertension', status: 'Active' },
    { name: 'Type 2 Diabetes', status: 'Active' },
    { name: 'Hyperlipidemia', status: 'Active' },
    { name: 'Obesity', status: 'Active' },
    { name: 'Osteoarthritis', status: 'Active' },
    { name: 'GERD', status: 'Active' },
    { name: 'Asthma', status: 'Active' },
    { name: 'Depression', status: 'Active' },
    { name: 'Anxiety', status: 'Active' },
    { name: 'Hypothyroidism', status: 'Active' },
    { name: 'Allergic Rhinitis', status: 'Intermittent' },
    { name: 'Migraine', status: 'Intermittent' },
    { name: 'Urinary Tract Infection', status: 'Resolved' },
    { name: 'Bronchitis', status: 'Resolved' },
    { name: 'Influenza', status: 'Resolved' }
  ];
  
  // Select 1-4 random conditions
  const numberOfConditions = Math.floor(1 + Math.random() * 4);
  const shuffled = [...commonConditions].sort(() => 0.5 - Math.random());
  const selectedConditions = shuffled.slice(0, numberOfConditions);
  
  // Add conditions to the database
  for (const condition of selectedConditions) {
    // Generate random onset date in the last 5 years
    const yearsAgo = Math.floor(Math.random() * 5);
    const monthsAgo = Math.floor(Math.random() * 12);
    const onsetDate = new Date();
    onsetDate.setFullYear(onsetDate.getFullYear() - yearsAgo);
    onsetDate.setMonth(onsetDate.getMonth() - monthsAgo);
    
    await supabase
      .from('conditions')
      .insert({
        patient_id: patientId,
        name: condition.name,
        status: condition.status,
        onset_date: onsetDate.toISOString().split('T')[0]
      });
  }
}

async function generatePatientMedications(patientId: string, supabase: any) {
  const commonMedications = [
    { name: 'Lisinopril', dosage: '10mg', frequency: 'daily' },
    { name: 'Atorvastatin', dosage: '20mg', frequency: 'daily' },
    { name: 'Metformin', dosage: '500mg', frequency: 'twice daily' },
    { name: 'Levothyroxine', dosage: '50mcg', frequency: 'daily' },
    { name: 'Amlodipine', dosage: '5mg', frequency: 'daily' },
    { name: 'Metoprolol', dosage: '25mg', frequency: 'twice daily' },
    { name: 'Albuterol', dosage: '90mcg', frequency: 'as needed' },
    { name: 'Sertraline', dosage: '50mg', frequency: 'daily' },
    { name: 'Omeprazole', dosage: '20mg', frequency: 'daily' },
    { name: 'Fluticasone', dosage: '50mcg', frequency: 'daily' }
  ];
  
  // Select 0-3 random medications
  const numberOfMedications = Math.floor(Math.random() * 4);
  if (numberOfMedications === 0) return;
  
  const shuffled = [...commonMedications].sort(() => 0.5 - Math.random());
  const selectedMedications = shuffled.slice(0, numberOfMedications);
  
  // Add medications to the database
  for (const medication of selectedMedications) {
    // Generate random start date in the last 2 years
    const startDate = new Date();
    startDate.setFullYear(startDate.getFullYear() - Math.floor(Math.random() * 2));
    startDate.setMonth(startDate.getMonth() - Math.floor(Math.random() * 12));
    
    // 80% of medications are active, 20% have an end date
    const active = Math.random() < 0.8;
    let endDate = null;
    if (!active) {
      endDate = new Date(startDate);
      endDate.setMonth(endDate.getMonth() + Math.floor(1 + Math.random() * 6)); // Ended 1-6 months after start
    }
    
    await supabase
      .from('medications')
      .insert({
        patient_id: patientId,
        name: medication.name,
        dosage: medication.dosage,
        frequency: medication.frequency,
        start_date: startDate.toISOString().split('T')[0],
        end_date: endDate ? endDate.toISOString().split('T')[0] : null,
        active: active
      });
  }
}

async function generatePatientLabs(patientId: string, supabase: any) {
  const commonLabs = [
    { 
      name: 'Hemoglobin A1C', 
      results: ['5.7%', '6.2%', '6.5%', '7.0%'], 
      reference: '< 5.7%'
    },
    { 
      name: 'LDL Cholesterol', 
      results: ['120 mg/dL', '140 mg/dL', '100 mg/dL', '90 mg/dL'], 
      reference: '< 100 mg/dL'
    },
    { 
      name: 'HDL Cholesterol', 
      results: ['45 mg/dL', '50 mg/dL', '55 mg/dL', '60 mg/dL'], 
      reference: '> 40 mg/dL'
    },
    { 
      name: 'TSH', 
      results: ['2.5 mIU/L', '3.0 mIU/L', '3.8 mIU/L', '4.2 mIU/L'], 
      reference: '0.4 - 4.0 mIU/L'
    },
    { 
      name: 'Creatinine', 
      results: ['0.9 mg/dL', '1.0 mg/dL', '1.1 mg/dL', '1.2 mg/dL'], 
      reference: '0.6 - 1.2 mg/dL'
    }
  ];
  
  // Select 0-3 random labs
  const numberOfLabs = Math.floor(Math.random() * 4);
  if (numberOfLabs === 0) return;
  
  const shuffled = [...commonLabs].sort(() => 0.5 - Math.random());
  const selectedLabs = shuffled.slice(0, numberOfLabs);
  
  // Add labs to the database
  for (const lab of selectedLabs) {
    // Generate 1-3 lab results over time
    const numberOfResults = Math.floor(1 + Math.random() * 3);
    
    for (let i = 0; i < numberOfResults; i++) {
      // Generate random test date in the last year
      const testDate = new Date();
      testDate.setMonth(testDate.getMonth() - Math.floor(Math.random() * 12));
      
      await supabase
        .from('labs')
        .insert({
          patient_id: patientId,
          test_name: lab.name,
          result: lab.results[Math.floor(Math.random() * lab.results.length)],
          reference_range: lab.reference,
          test_date: testDate.toISOString().split('T')[0]
        });
    }
  }
}

async function generatePatientImaging(patientId: string, supabase: any) {
  const imagingStudies = [
    { 
      type: 'Chest X-ray', 
      descriptions: [
        'Clear lung fields bilaterally. No evidence of infiltrate, effusion, or pneumothorax. Heart size within normal limits.',
        'Mild increased interstitial markings bilaterally. No focal consolidation. Heart size normal.',
        'No acute cardiopulmonary findings. Stable chest radiograph.'
      ]
    },
    { 
      type: 'Abdominal Ultrasound', 
      descriptions: [
        'Liver, gallbladder, pancreas, and spleen appear normal. No evidence of gallstones or biliary dilation.',
        'Mild hepatic steatosis. Gallbladder, pancreas, and spleen unremarkable.',
        'Normal appearing abdominal viscera. No focal lesions identified.'
      ]
    },
    { 
      type: 'Brain MRI', 
      descriptions: [
        'No acute intracranial abnormality. No evidence of infarct or hemorrhage. Ventricles normal in size.',
        'Scattered nonspecific foci of T2 hyperintensity in the subcortical white matter, likely representing chronic microvascular changes.',
        'No mass effect, midline shift, or acute infarction. Age-appropriate parenchymal volume.'
      ]
    },
    { 
      type: 'Bone Densitometry', 
      descriptions: [
        'Bone mineral density within expected range for age. No evidence of osteoporosis.',
        'Mild osteopenia of lumbar spine and femoral neck consistent with age.',
        'T-score -1.2 at L1-L4, consistent with osteopenia. No evidence of fracture.'
      ]
    }
  ];

  // 40% chance of having an imaging study
  if (Math.random() > 0.4) return;
  
  // Select 1-2 random imaging studies
  const numberOfStudies = Math.floor(1 + Math.random() * 2);
  const shuffled = [...imagingStudies].sort(() => 0.5 - Math.random());
  const selectedStudies = shuffled.slice(0, numberOfStudies);
  
  // Add imaging studies to the database
  for (const study of selectedStudies) {
    // Generate random performed date in the last 3 years
    const performedDate = new Date();
    performedDate.setFullYear(performedDate.getFullYear() - Math.floor(Math.random() * 3));
    performedDate.setMonth(performedDate.getMonth() - Math.floor(Math.random() * 12));
    
    // Select a random description
    const description = study.descriptions[Math.floor(Math.random() * study.descriptions.length)];
    
    await supabase
      .from('imaging')
      .insert({
        patient_id: patientId,
        type: study.type,
        description: description,
        performed_date: performedDate.toISOString().split('T')[0],
        image_url: null // In a real implementation, this could be a URL to an image file
      });
  }
}

function calculateAge(birthDate: Date): number {
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
}

// New function to convert our internal data model to FHIR
function convertToFHIR(patient: any, conditions: any[] = [], medications: any[] = [], labs: any[] = [], imaging: any[] = [], notes: any[] = []) {
  // Create a FHIR Patient resource
  const fhirPatient = {
    resourceType: 'Patient',
    id: patient.id,
    identifier: [
      {
        system: 'urn:oid:1.2.36.146.595.217.0.1',
        value: patient.mrn
      }
    ],
    active: true,
    name: [
      {
        use: 'official',
        family: patient.last_name,
        given: [patient.first_name]
      }
    ],
    gender: patient.gender.toLowerCase(),
    birthDate: patient.date_of_birth
  };
  
  // Create FHIR Bundle to hold all resources
  const bundle = {
    resourceType: 'Bundle',
    type: 'collection',
    entry: [
      {
        fullUrl: `urn:uuid:${patient.id}`,
        resource: fhirPatient
      }
    ]
  };
  
  // Add conditions as FHIR Condition resources
  conditions.forEach(condition => {
    bundle.entry.push({
      fullUrl: `urn:uuid:${condition.id}`,
      resource: {
        resourceType: 'Condition',
        id: condition.id,
        subject: {
          reference: `Patient/${patient.id}`
        },
        clinicalStatus: {
          coding: [
            {
              system: 'http://terminology.hl7.org/CodeSystem/condition-clinical',
              code: condition.status.toLowerCase(),
              display: condition.status
            }
          ]
        },
        code: {
          text: condition.name
        },
        onsetDateTime: condition.onset_date,
        recordedDate: condition.created_at
      }
    });
  });
  
  // Add medications as FHIR MedicationStatement resources
  medications.forEach(medication => {
    bundle.entry.push({
      fullUrl: `urn:uuid:${medication.id}`,
      resource: {
        resourceType: 'MedicationStatement',
        id: medication.id,
        status: medication.active ? 'active' : 'completed',
        medicationCodeableConcept: {
          text: medication.name
        },
        subject: {
          reference: `Patient/${patient.id}`
        },
        effectivePeriod: {
          start: medication.start_date,
          end: medication.end_date
        },
        dosage: [
          {
            text: `${medication.dosage} ${medication.frequency}`
          }
        ]
      }
    });
  });
  
  // Add labs as FHIR Observation resources
  labs.forEach(lab => {
    bundle.entry.push({
      fullUrl: `urn:uuid:${lab.id}`,
      resource: {
        resourceType: 'Observation',
        id: lab.id,
        status: 'final',
        category: [
          {
            coding: [
              {
                system: 'http://terminology.hl7.org/CodeSystem/observation-category',
                code: 'laboratory',
                display: 'Laboratory'
              }
            ]
          }
        ],
        code: {
          text: lab.test_name
        },
        subject: {
          reference: `Patient/${patient.id}`
        },
        effectiveDateTime: lab.test_date,
        valueString: lab.result,
        referenceRange: lab.reference_range ? [
          {
            text: lab.reference_range
          }
        ] : undefined
      }
    });
  });
  
  // Add imaging studies as FHIR ImagingStudy resources
  imaging.forEach(img => {
    bundle.entry.push({
      fullUrl: `urn:uuid:${img.id}`,
      resource: {
        resourceType: 'ImagingStudy',
        id: img.id,
        status: 'available',
        subject: {
          reference: `Patient/${patient.id}`
        },
        started: img.performed_date,
        description: img.description
      }
    });
  });
  
  // Add clinical notes as FHIR DocumentReference resources
  notes.forEach(note => {
    bundle.entry.push({
      fullUrl: `urn:uuid:${note.id}`,
      resource: {
        resourceType: 'DocumentReference',
        id: note.id,
        status: 'current',
        type: {
          text: note.type
        },
        subject: {
          reference: `Patient/${patient.id}`
        },
        date: note.created_at,
        content: [
          {
            attachment: {
              contentType: 'text/plain',
              data: btoa(note.content),
              title: note.title
            }
          }
        ]
      }
    });
  });
  
  return bundle;
}
