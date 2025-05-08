
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
const openAIApiKey = Deno.env.get('OPENAI_API_KEY') || '';

const supabase = createClient(supabaseUrl, serviceRoleKey);

// Configure CORS headers for browser clients
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Define the conditions that commonly co-occur (comorbidities)
const comorbidities = {
  'Hypertension': ['Diabetes Mellitus', 'Coronary Artery Disease', 'Hyperlipidemia', 'Chronic Kidney Disease', 'Obesity'],
  'Diabetes Mellitus': ['Hypertension', 'Diabetic Neuropathy', 'Diabetic Retinopathy', 'Obesity', 'Chronic Kidney Disease'],
  'Asthma': ['Allergic Rhinitis', 'Eczema', 'GERD', 'Obesity', 'Obstructive Sleep Apnea'],
  'COPD': ['Hypertension', 'Coronary Artery Disease', 'Lung Cancer', 'Osteoporosis', 'Depression'],
  'Depression': ['Anxiety', 'Chronic Pain', 'Insomnia', 'Substance Abuse', 'Hypothyroidism'],
  'Obesity': ['Hypertension', 'Diabetes Mellitus', 'Obstructive Sleep Apnea', 'GERD', 'Osteoarthritis'],
};

// Define common medications for each condition
const medicationsForConditions = {
  'Hypertension': [
    { name: 'Lisinopril', dosage: '10 mg', frequency: 'daily' },
    { name: 'Amlodipine', dosage: '5 mg', frequency: 'daily' },
    { name: 'Losartan', dosage: '50 mg', frequency: 'daily' },
    { name: 'Hydrochlorothiazide', dosage: '25 mg', frequency: 'daily' },
    { name: 'Metoprolol', dosage: '50 mg', frequency: 'twice daily' }
  ],
  'Diabetes Mellitus': [
    { name: 'Metformin', dosage: '1000 mg', frequency: 'twice daily' },
    { name: 'Glipizide', dosage: '5 mg', frequency: 'daily' },
    { name: 'Insulin Glargine', dosage: '20 units', frequency: 'nightly' },
    { name: 'Jardiance', dosage: '10 mg', frequency: 'daily' },
    { name: 'Januvia', dosage: '100 mg', frequency: 'daily' }
  ],
  'Asthma': [
    { name: 'Albuterol', dosage: '90 mcg', frequency: '2 puffs as needed' },
    { name: 'Flovent', dosage: '110 mcg', frequency: '2 puffs twice daily' },
    { name: 'Montelukast', dosage: '10 mg', frequency: 'daily' },
    { name: 'Prednisone', dosage: '40 mg', frequency: 'daily for 5 days' },
    { name: 'Symbicort', dosage: '160/4.5 mcg', frequency: '2 puffs twice daily' }
  ],
  // Add more conditions and their medications as needed
};

// Define common lab tests for each condition
const labTestsForConditions = {
  'Hypertension': [
    { name: 'Basic Metabolic Panel', result: 'Within normal limits', reference_range: 'Normal' },
    { name: 'Lipid Panel', result: 'Total Cholesterol: 190 mg/dL', reference_range: '< 200 mg/dL' },
    { name: 'Urine Microalbumin', result: '15 mg/L', reference_range: '< 20 mg/L' },
    { name: 'Serum Creatinine', result: '0.9 mg/dL', reference_range: '0.6-1.2 mg/dL' }
  ],
  'Diabetes Mellitus': [
    { name: 'Hemoglobin A1C', result: '7.2%', reference_range: '< 5.7%' },
    { name: 'Fasting Blood Glucose', result: '130 mg/dL', reference_range: '70-100 mg/dL' },
    { name: 'Lipid Panel', result: 'LDL: 110 mg/dL', reference_range: '< 100 mg/dL' },
    { name: 'Urine Microalbumin', result: '25 mg/L', reference_range: '< 20 mg/L' }
  ],
  'Asthma': [
    { name: 'Pulmonary Function Test', result: 'FEV1: 82% predicted', reference_range: '> 80% predicted' },
    { name: 'Peak Flow', result: '380 L/min', reference_range: '400-600 L/min' },
    { name: 'CBC', result: 'Eosinophils: 6%', reference_range: '0-5%' },
    { name: 'Arterial Blood Gas', result: 'pH: 7.40, pO2: 95 mmHg', reference_range: 'pH: 7.35-7.45, pO2: 80-100 mmHg' }
  ],
  // Add more conditions and their lab tests as needed
};

// Define common imaging studies for each condition
const imagingForConditions = {
  'Hypertension': [
    { type: 'Chest X-ray', description: 'Normal heart size without evidence of cardiomegaly.' },
    { type: 'Renal Ultrasound', description: 'Normal kidney size and echogenicity bilaterally. No evidence of renal artery stenosis.' },
    { type: 'Echocardiogram', description: 'Mild left ventricular hypertrophy. Ejection fraction 55%.' }
  ],
  'Diabetes Mellitus': [
    { type: 'Retinal Photography', description: 'Mild non-proliferative diabetic retinopathy in both eyes.' },
    { type: 'Foot X-ray', description: 'No evidence of osteomyelitis or Charcot arthropathy.' },
    { type: 'Abdominal Ultrasound', description: 'Mild hepatic steatosis consistent with fatty liver disease.' }
  ],
  'COPD': [
    { type: 'Chest X-ray', description: 'Hyperinflated lungs with flattened diaphragm. Increased AP diameter.' },
    { type: 'CT Chest', description: 'Emphysematous changes predominantly in upper lobes. No evidence of mass lesions.' },
    { type: 'Ventilation/Perfusion Scan', description: 'Heterogeneous ventilation with matched perfusion defects.' }
  ],
  // Add more conditions and their imaging studies as needed
};

// Define common note types and templates
const noteTypes = [
  'SOAP Note',
  'Progress Note',
  'H&P',
  'Discharge Summary',
  'Consultation Note',
  'Emergency Department Note',
  'Radiology Report',
  'Echocardiogram Report',
  'Pathology Report'
];

// Function to generate random date within a range
function getRandomDate(start: Date, end: Date): Date {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

// Function to get a random element from an array
function getRandomItem<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

// Function to get a random integer between min and max (inclusive)
function getRandomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Function to generate notes for a patient based on their conditions
async function generatePatientNotes(patientId: string, conditions: any[], patientInfo: any): Promise<any[]> {
  // Generate between 2 and 10 notes
  const noteCount = getRandomInt(2, 10);
  const notes = [];
  
  // If we have the OpenAI API key, use it to generate more realistic notes
  const useAI = !!openAIApiKey;
  
  // Get the current date
  const now = new Date();
  
  // Sort note dates from newest to oldest
  const noteDates = [];
  for (let i = 0; i < noteCount; i++) {
    // Generate dates within the last 2 years
    const twoYearsAgo = new Date(now);
    twoYearsAgo.setFullYear(now.getFullYear() - 2);
    noteDates.push(getRandomDate(twoYearsAgo, now));
  }
  noteDates.sort((a, b) => b.getTime() - a.getTime());
  
  for (let i = 0; i < noteCount; i++) {
    const noteType = getRandomItem(noteTypes);
    const noteDate = noteDates[i].toISOString().split('T')[0];
    
    let noteTitle = `${noteType} - ${noteDate}`;
    if (noteType === 'Progress Note') {
      noteTitle = `Follow-up ${noteType} - ${noteDate}`;
    } else if (noteType === 'Consultation Note') {
      const specialties = ['Cardiology', 'Neurology', 'Endocrinology', 'Orthopedics', 'Pulmonology'];
      noteTitle = `${getRandomItem(specialties)} ${noteType} - ${noteDate}`;
    }
    
    let noteContent = '';
    
    if (useAI) {
      try {
        // Use OpenAI to generate a realistic clinical note
        const conditionNames = conditions.map(c => c.name).join(', ');
        
        const prompt = `Generate a realistic ${noteType} for a ${patientInfo.age}-year-old ${patientInfo.gender === 'M' ? 'male' : 'female'} patient with the following conditions: ${conditionNames}. 
        The note should be dated ${noteDate} and include appropriate medical terminology, abbreviations, and structure for this type of note.
        Use a clinical style with appropriate medical jargon, abbreviations (like pt for patient, c/o for complains of), and measurement shorthand.`;
        
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${openAIApiKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages: [
              { role: 'system', content: 'You are a medical professional writing clinical notes. Write in the style of real clinical documentation with appropriate medical terminology, abbreviations, and structure.' },
              { role: 'user', content: prompt }
            ],
            temperature: 0.7
          })
        });
        
        const data = await response.json();
        if (data.choices && data.choices[0] && data.choices[0].message) {
          noteContent = data.choices[0].message.content;
        } else {
          throw new Error('No content returned from OpenAI');
        }
      } catch (error) {
        console.error('Error generating note with AI:', error);
        noteContent = generateBasicNote(noteType, patientInfo, conditions);
      }
    } else {
      noteContent = generateBasicNote(noteType, patientInfo, conditions);
    }
    
    // Create the note object
    const note = {
      patient_id: patientId,
      type: noteType,
      title: noteTitle,
      content: noteContent,
      created_at: noteDates[i].toISOString(),
      updated_at: noteDates[i].toISOString()
    };
    
    notes.push(note);
  }
  
  return notes;
}

// Function to generate a basic note without AI
function generateBasicNote(noteType: string, patientInfo: any, conditions: any[]): string {
  const conditionList = conditions.map(c => c.name).join(', ');
  const age = patientInfo.age;
  const gender = patientInfo.gender === 'M' ? 'male' : 'female';
  
  switch (noteType) {
    case 'SOAP Note':
      return `S: Pt is a ${age}yo ${gender} with ${conditionList} presenting for follow-up. Reports feeling "about the same" since last visit. No new complaints.

O: 
VS: BP 132/84, HR 78, RR 16, Temp 98.6F, O2 Sat 97% RA
Gen: Alert and oriented x3, NAD
CV: RRR, normal S1/S2, no m/r/g
Resp: CTAB, no wheezes or rhonchi
Abd: Soft, NT/ND, no HSM
Ext: No edema, pulses 2+ throughout

A/P:
1. ${conditions[0]?.name || 'Primary diagnosis'}: Stable. Continue current medications.
2. ${conditions[1]?.name || 'Secondary diagnosis'}: Stable. Monitor lab values.
3. Follow up in 3 months.`;

    case 'Progress Note':
      return `Pt seen in clinic today for routine follow up of ${conditionList}.

Interval History: Patient reports compliance with medications. No new symptoms or concerns since last visit.

Exam: Vitals stable. Physical exam unchanged from previous visit.

Assessment & Plan:
- Continue current medication regimen
- Labs ordered: Basic metabolic panel, lipid panel
- Return to clinic in 3 months`;

    case 'H&P':
      return `History and Physical

CC: "${patientInfo.age}yo ${gender} with ${conditionList} admitted for evaluation"

HPI: Patient with history of ${conditionList} presenting with symptoms of [chief complaint]. Symptoms began approximately [timeframe] prior to admission. [Additional details about symptom progression].

PMH: ${conditionList}

Medications: [List of current medications]

Allergies: NKDA

Social History: [smoking/alcohol/drugs]

Family History: [relevant family history]

ROS: [relevant positive and negative findings]

Physical Exam:
Vitals: [BP, HR, RR, Temp, O2 sat]
General: [general appearance]
HEENT: [head, eyes, ears, nose, throat findings]
CV: [cardiovascular findings]
Resp: [respiratory findings]
GI: [gastrointestinal findings]
GU: [genitourinary findings]
Ext: [extremities findings]
Neuro: [neurological findings]

Assessment/Plan:
1. [Primary diagnosis]: [Plan]
2. [Secondary diagnosis]: [Plan]
3. [Tertiary diagnosis]: [Plan]`;

    // Add cases for other note types
    default:
      return `Clinical note for ${age}yo ${gender} with ${conditionList}.

This is a ${noteType} documenting the patient's ongoing management of their medical conditions.

The patient is currently stable on their medication regimen. Vital signs within normal limits. 

Will continue to monitor and follow up as needed.`;
  }
}

// Function to enhance patient record with additional data
async function enhancePatientRecord(patientId: string) {
  try {
    // First, fetch the existing patient data
    const { data: patient, error: patientError } = await supabase
      .from('patients')
      .select('*')
      .eq('id', patientId)
      .single();
      
    if (patientError) throw patientError;
    
    if (!patient) {
      throw new Error(`Patient with ID ${patientId} not found`);
    }
    
    // Calculate patient age
    const birthDate = new Date(patient.date_of_birth);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    const patientInfo = {
      name: `${patient.first_name} ${patient.last_name}`,
      age: age,
      gender: patient.gender,
      dob: patient.date_of_birth
    };
    
    // Fetch existing conditions
    const { data: existingConditions, error: conditionError } = await supabase
      .from('conditions')
      .select('*')
      .eq('patient_id', patientId);
      
    if (conditionError) throw conditionError;
    
    // Determine primary conditions - use existing ones or create new ones
    let primaryConditions = existingConditions || [];
    
    if (primaryConditions.length === 0) {
      // No existing conditions, create 1-3 primary conditions
      const possiblePrimaryConditions = Object.keys(comorbidities);
      const numPrimaryConditions = getRandomInt(1, 3);
      
      for (let i = 0; i < numPrimaryConditions; i++) {
        const conditionName = possiblePrimaryConditions[i % possiblePrimaryConditions.length];
        
        // Add primary condition
        const startDate = getRandomDate(new Date(today.getFullYear() - 5, 0, 1), today);
        
        primaryConditions.push({
          patient_id: patientId,
          name: conditionName,
          status: Math.random() > 0.2 ? 'active' : 'resolved',
          onset_date: startDate.toISOString().split('T')[0],
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        });
      }
      
      // Insert primary conditions
      const { error: insertError } = await supabase
        .from('conditions')
        .insert(primaryConditions);
        
      if (insertError) throw insertError;
    }
    
    // Add comorbidities for primary conditions (2-5 additional conditions)
    const comorbidityCount = getRandomInt(2, 5);
    const comorbidityConditions = [];
    const addedConditions = new Set(primaryConditions.map(c => c.name));
    
    for (const primaryCondition of primaryConditions) {
      if (comorbidities[primaryCondition.name]) {
        const possibleComorbidities = comorbidities[primaryCondition.name];
        
        for (const comorbidity of possibleComorbidities) {
          // Skip if we've already added this condition or if we've reached our limit
          if (addedConditions.has(comorbidity) || comorbidityConditions.length >= comorbidityCount) {
            continue;
          }
          
          // Add comorbidity with a random onset date after the primary condition
          const primaryOnsetDate = new Date(primaryCondition.onset_date);
          const comorbidityOnsetDate = getRandomDate(primaryOnsetDate, today);
          
          comorbidityConditions.push({
            patient_id: patientId,
            name: comorbidity,
            status: Math.random() > 0.3 ? 'active' : 'resolved',
            onset_date: comorbidityOnsetDate.toISOString().split('T')[0],
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          });
          
          addedConditions.add(comorbidity);
          
          // Break if we've added enough comorbidities
          if (comorbidityConditions.length >= comorbidityCount) {
            break;
          }
        }
      }
    }
    
    // Insert comorbidity conditions if any
    if (comorbidityConditions.length > 0) {
      const { error: comorbidityError } = await supabase
        .from('conditions')
        .insert(comorbidityConditions);
        
      if (comorbidityError) throw comorbidityError;
    }
    
    // Combine primary and comorbidity conditions for further processing
    const allConditions = [...primaryConditions, ...comorbidityConditions];
    
    // Generate medications for conditions (1-3 meds per condition)
    const medications = [];
    const addedMedications = new Set();
    
    for (const condition of allConditions) {
      if (medicationsForConditions[condition.name]) {
        const possibleMeds = medicationsForConditions[condition.name];
        const medCount = getRandomInt(1, Math.min(3, possibleMeds.length));
        
        for (let i = 0; i < medCount; i++) {
          const med = possibleMeds[i % possibleMeds.length];
          
          // Skip if we've already added this medication
          if (addedMedications.has(med.name)) {
            continue;
          }
          
          // Generate a start date after the condition onset
          const conditionOnsetDate = new Date(condition.onset_date);
          const medStartDate = getRandomDate(conditionOnsetDate, today);
          
          // Determine if the medication is active or inactive
          const isActive = Math.random() > 0.3;
          
          // If inactive, generate an end date between start date and today
          let endDate = null;
          if (!isActive) {
            endDate = getRandomDate(medStartDate, today).toISOString().split('T')[0];
          }
          
          medications.push({
            patient_id: patientId,
            name: med.name,
            dosage: med.dosage,
            frequency: med.frequency,
            start_date: medStartDate.toISOString().split('T')[0],
            end_date: endDate,
            active: isActive,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          });
          
          addedMedications.add(med.name);
        }
      }
    }
    
    // Insert medications
    if (medications.length > 0) {
      const { error: medicationError } = await supabase
        .from('medications')
        .insert(medications);
        
      if (medicationError) throw medicationError;
    }
    
    // Generate lab tests for conditions (2-8 labs total)
    const labTests = [];
    const addedLabs = new Set();
    
    // Generate 1-3 labs per condition
    for (const condition of allConditions) {
      if (labTestsForConditions[condition.name]) {
        const possibleLabs = labTestsForConditions[condition.name];
        const labCount = getRandomInt(1, Math.min(3, possibleLabs.length));
        
        for (let i = 0; i < labCount; i++) {
          const lab = possibleLabs[i % possibleLabs.length];
          
          // Skip if we've already added this lab test or reached max labs
          if (addedLabs.has(lab.name) || labTests.length >= 8) {
            continue;
          }
          
          // Generate a test date after the condition onset
          const conditionOnsetDate = new Date(condition.onset_date);
          const testDate = getRandomDate(conditionOnsetDate, today);
          
          labTests.push({
            patient_id: patientId,
            test_name: lab.name,
            result: lab.result,
            reference_range: lab.reference_range,
            test_date: testDate.toISOString().split('T')[0],
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          });
          
          addedLabs.add(lab.name);
          
          // Break if we've added enough labs total
          if (labTests.length >= 8) {
            break;
          }
        }
      }
    }
    
    // Insert lab tests
    if (labTests.length > 0) {
      const { error: labError } = await supabase
        .from('labs')
        .insert(labTests);
        
      if (labError) throw labError;
    }
    
    // Generate imaging studies for conditions (1-5 imaging studies total)
    const imagingStudies = [];
    const addedImaging = new Set();
    
    for (const condition of allConditions) {
      if (imagingForConditions[condition.name]) {
        const possibleImaging = imagingForConditions[condition.name];
        const imagingCount = getRandomInt(1, Math.min(2, possibleImaging.length));
        
        for (let i = 0; i < imagingCount; i++) {
          const imaging = possibleImaging[i % possibleImaging.length];
          
          // Skip if we've already added this imaging study or reached max
          if (addedImaging.has(imaging.type) || imagingStudies.length >= 5) {
            continue;
          }
          
          // Generate a performed date after the condition onset
          const conditionOnsetDate = new Date(condition.onset_date);
          const performedDate = getRandomDate(conditionOnsetDate, today);
          
          imagingStudies.push({
            patient_id: patientId,
            type: imaging.type,
            description: imaging.description,
            image_url: null, // No actual image
            performed_date: performedDate.toISOString().split('T')[0],
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          });
          
          addedImaging.add(imaging.type);
          
          // Break if we've added enough imaging studies total
          if (imagingStudies.length >= 5) {
            break;
          }
        }
      }
    }
    
    // Insert imaging studies
    if (imagingStudies.length > 0) {
      const { error: imagingError } = await supabase
        .from('imaging')
        .insert(imagingStudies);
        
      if (imagingError) throw imagingError;
    }
    
    // Generate clinical notes
    const notes = await generatePatientNotes(patientId, [...primaryConditions, ...comorbidityConditions], patientInfo);
    
    // Insert notes
    if (notes.length > 0) {
      const { error: noteError } = await supabase
        .from('medical_notes')
        .insert(notes);
        
      if (noteError) throw noteError;
    }
    
    return {
      patientId,
      addedData: {
        conditions: primaryConditions.length + comorbidityConditions.length,
        medications: medications.length,
        labs: labTests.length,
        imaging: imagingStudies.length,
        notes: notes.length
      }
    };
    
  } catch (error) {
    console.error(`Error enhancing patient record ${patientId}:`, error);
    throw error;
  }
}

// Main function to handle API requests
serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }
  
  try {
    const { patientIds } = await req.json();
    
    if (!patientIds || !Array.isArray(patientIds) || patientIds.length === 0) {
      throw new Error('Invalid or missing patientIds array');
    }
    
    const results = [];
    const errors = [];
    
    // Process each patient
    for (const patientId of patientIds) {
      try {
        const result = await enhancePatientRecord(patientId);
        results.push(result);
      } catch (error) {
        console.error(`Error processing patient ${patientId}:`, error);
        errors.push({
          patientId,
          error: error.message || 'Unknown error'
        });
      }
    }
    
    return new Response(
      JSON.stringify({
        success: true,
        results,
        errors,
        message: `Enhanced ${results.length} patient records. ${errors.length} errors occurred.`
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }}
    );
    
  } catch (error) {
    console.error('Error in generate-comprehensive-records function:', error);
    
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message || 'An unknown error occurred'
      }),
      { 
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
