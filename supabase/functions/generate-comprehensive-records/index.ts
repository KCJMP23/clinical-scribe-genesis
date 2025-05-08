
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
  'Coronary Artery Disease': ['Hypertension', 'Hyperlipidemia', 'Diabetes Mellitus', 'Heart Failure', 'Peripheral Vascular Disease'],
  'Heart Failure': ['Hypertension', 'Coronary Artery Disease', 'Atrial Fibrillation', 'Chronic Kidney Disease', 'COPD'],
  'Chronic Kidney Disease': ['Hypertension', 'Diabetes Mellitus', 'Heart Failure', 'Anemia', 'Secondary Hyperparathyroidism'],
  'Osteoarthritis': ['Obesity', 'Hypertension', 'Diabetes Mellitus', 'Depression', 'Chronic Pain'],
  'Stroke': ['Hypertension', 'Atrial Fibrillation', 'Coronary Artery Disease', 'Diabetes Mellitus', 'Hyperlipidemia'],
  'Cancer': ['Depression', 'Anemia', 'Pain', 'Cachexia', 'Venous Thromboembolism'],
  'Alzheimer\'s Disease': ['Depression', 'Anxiety', 'Insomnia', 'Hypertension', 'Osteoporosis'],
  'Parkinson\'s Disease': ['Depression', 'Dementia', 'Constipation', 'Orthostatic Hypotension', 'Sleep Disorders'],
};

// Define common medications for each condition
const medicationsForConditions = {
  'Hypertension': [
    { name: 'Lisinopril', dosage: '10 mg', frequency: 'daily' },
    { name: 'Amlodipine', dosage: '5 mg', frequency: 'daily' },
    { name: 'Losartan', dosage: '50 mg', frequency: 'daily' },
    { name: 'Hydrochlorothiazide', dosage: '25 mg', frequency: 'daily' },
    { name: 'Metoprolol', dosage: '50 mg', frequency: 'twice daily' },
    { name: 'Valsartan', dosage: '80 mg', frequency: 'daily' },
    { name: 'Diltiazem', dosage: '120 mg', frequency: 'daily' }
  ],
  'Diabetes Mellitus': [
    { name: 'Metformin', dosage: '1000 mg', frequency: 'twice daily' },
    { name: 'Glipizide', dosage: '5 mg', frequency: 'daily' },
    { name: 'Insulin Glargine', dosage: '20 units', frequency: 'nightly' },
    { name: 'Jardiance', dosage: '10 mg', frequency: 'daily' },
    { name: 'Januvia', dosage: '100 mg', frequency: 'daily' },
    { name: 'Ozempic', dosage: '0.5 mg', frequency: 'weekly' },
    { name: 'Trulicity', dosage: '0.75 mg', frequency: 'weekly' }
  ],
  'Asthma': [
    { name: 'Albuterol', dosage: '90 mcg', frequency: '2 puffs as needed' },
    { name: 'Flovent', dosage: '110 mcg', frequency: '2 puffs twice daily' },
    { name: 'Montelukast', dosage: '10 mg', frequency: 'daily' },
    { name: 'Prednisone', dosage: '40 mg', frequency: 'daily for 5 days' },
    { name: 'Symbicort', dosage: '160/4.5 mcg', frequency: '2 puffs twice daily' },
    { name: 'Dulera', dosage: '200/5 mcg', frequency: '2 puffs twice daily' }
  ],
  'COPD': [
    { name: 'Spiriva', dosage: '18 mcg', frequency: 'daily' },
    { name: 'Advair', dosage: '250/50 mcg', frequency: '1 puff twice daily' },
    { name: 'Albuterol', dosage: '90 mcg', frequency: '2 puffs as needed' },
    { name: 'Trelegy Ellipta', dosage: '100/62.5/25 mcg', frequency: '1 inhalation daily' },
    { name: 'Stiolto Respimat', dosage: '2.5/2.5 mcg', frequency: '2 puffs once daily' }
  ],
  'Depression': [
    { name: 'Sertraline', dosage: '50 mg', frequency: 'daily' },
    { name: 'Escitalopram', dosage: '10 mg', frequency: 'daily' },
    { name: 'Bupropion', dosage: '150 mg XL', frequency: 'daily' },
    { name: 'Venlafaxine', dosage: '75 mg', frequency: 'daily' },
    { name: 'Mirtazapine', dosage: '15 mg', frequency: 'nightly' }
  ],
  'Hyperlipidemia': [
    { name: 'Atorvastatin', dosage: '20 mg', frequency: 'daily' },
    { name: 'Rosuvastatin', dosage: '10 mg', frequency: 'daily' },
    { name: 'Simvastatin', dosage: '40 mg', frequency: 'nightly' },
    { name: 'Ezetimibe', dosage: '10 mg', frequency: 'daily' },
    { name: 'Fenofibrate', dosage: '145 mg', frequency: 'daily' }
  ],
  'Coronary Artery Disease': [
    { name: 'Aspirin', dosage: '81 mg', frequency: 'daily' },
    { name: 'Clopidogrel', dosage: '75 mg', frequency: 'daily' },
    { name: 'Atorvastatin', dosage: '40 mg', frequency: 'daily' },
    { name: 'Metoprolol', dosage: '25 mg', frequency: 'twice daily' },
    { name: 'Isosorbide Mononitrate', dosage: '30 mg', frequency: 'daily' }
  ],
  'Heart Failure': [
    { name: 'Furosemide', dosage: '40 mg', frequency: 'daily' },
    { name: 'Lisinopril', dosage: '10 mg', frequency: 'daily' },
    { name: 'Metoprolol Succinate', dosage: '25 mg', frequency: 'daily' },
    { name: 'Spironolactone', dosage: '25 mg', frequency: 'daily' },
    { name: 'Entresto', dosage: '24/26 mg', frequency: 'twice daily' }
  ],
  'Chronic Kidney Disease': [
    { name: 'Lisinopril', dosage: '5 mg', frequency: 'daily' },
    { name: 'Calcitriol', dosage: '0.25 mcg', frequency: 'daily' },
    { name: 'Sevelamer', dosage: '800 mg', frequency: 'with meals' },
    { name: 'Epoetin Alfa', dosage: '10,000 units', frequency: 'weekly' },
    { name: 'Ferrous Sulfate', dosage: '325 mg', frequency: 'daily' }
  ],
  'Osteoarthritis': [
    { name: 'Acetaminophen', dosage: '650 mg', frequency: 'every 6 hours as needed' },
    { name: 'Ibuprofen', dosage: '600 mg', frequency: 'three times daily with food' },
    { name: 'Meloxicam', dosage: '15 mg', frequency: 'daily' },
    { name: 'Tramadol', dosage: '50 mg', frequency: 'every 6 hours as needed' },
    { name: 'Duloxetine', dosage: '30 mg', frequency: 'daily' }
  ],
  'Stroke': [
    { name: 'Aspirin', dosage: '81 mg', frequency: 'daily' },
    { name: 'Clopidogrel', dosage: '75 mg', frequency: 'daily' },
    { name: 'Atorvastatin', dosage: '40 mg', frequency: 'daily' },
    { name: 'Warfarin', dosage: '5 mg', frequency: 'daily' },
    { name: 'Apixaban', dosage: '5 mg', frequency: 'twice daily' }
  ],
  'Obesity': [
    { name: 'Phentermine', dosage: '37.5 mg', frequency: 'daily' },
    { name: 'Contrave', dosage: '8/90 mg', frequency: 'twice daily' },
    { name: 'Wegovy', dosage: '0.25 mg', frequency: 'weekly' },
    { name: 'Saxenda', dosage: '3 mg', frequency: 'daily' },
    { name: 'Metformin', dosage: '1000 mg', frequency: 'twice daily' }
  ]
};

// Define common lab tests for each condition
const labTestsForConditions = {
  'Hypertension': [
    { name: 'Basic Metabolic Panel', result: 'Within normal limits', reference_range: 'Normal' },
    { name: 'Lipid Panel', result: 'Total Cholesterol: 190 mg/dL', reference_range: '< 200 mg/dL' },
    { name: 'Urine Microalbumin', result: '15 mg/L', reference_range: '< 20 mg/L' },
    { name: 'Serum Creatinine', result: '0.9 mg/dL', reference_range: '0.6-1.2 mg/dL' },
    { name: 'Uric Acid', result: '6.1 mg/dL', reference_range: '3.5-7.2 mg/dL' }
  ],
  'Diabetes Mellitus': [
    { name: 'Hemoglobin A1C', result: '7.2%', reference_range: '< 5.7%' },
    { name: 'Fasting Blood Glucose', result: '130 mg/dL', reference_range: '70-100 mg/dL' },
    { name: 'Lipid Panel', result: 'LDL: 110 mg/dL', reference_range: '< 100 mg/dL' },
    { name: 'Urine Microalbumin', result: '25 mg/L', reference_range: '< 20 mg/L' },
    { name: 'C-Peptide', result: '2.1 ng/mL', reference_range: '0.8-3.1 ng/mL' }
  ],
  'Asthma': [
    { name: 'Pulmonary Function Test', result: 'FEV1: 82% predicted', reference_range: '> 80% predicted' },
    { name: 'Peak Flow', result: '380 L/min', reference_range: '400-600 L/min' },
    { name: 'CBC', result: 'Eosinophils: 6%', reference_range: '0-5%' },
    { name: 'Arterial Blood Gas', result: 'pH: 7.40, pO2: 95 mmHg', reference_range: 'pH: 7.35-7.45, pO2: 80-100 mmHg' },
    { name: 'IgE Level', result: '190 IU/mL', reference_range: '< 100 IU/mL' }
  ],
  'COPD': [
    { name: 'Pulmonary Function Test', result: 'FEV1/FVC: 65%', reference_range: '> 70%' },
    { name: 'Arterial Blood Gas', result: 'pH: 7.38, pO2: 88 mmHg, pCO2: 44 mmHg', reference_range: 'pH: 7.35-7.45, pO2: 80-100 mmHg, pCO2: 35-45 mmHg' },
    { name: 'CBC', result: 'Hgb: 14.5 g/dL', reference_range: '12-16 g/dL' },
    { name: 'Basic Metabolic Panel', result: 'Within normal limits', reference_range: 'Normal' },
    { name: 'Pulse Oximetry', result: '94% on room air', reference_range: '> 95%' }
  ],
  'Depression': [
    { name: 'TSH', result: '2.1 mIU/L', reference_range: '0.4-4.0 mIU/L' },
    { name: 'Vitamin D', result: '28 ng/mL', reference_range: '30-80 ng/mL' },
    { name: 'Complete Blood Count', result: 'Within normal limits', reference_range: 'Normal' },
    { name: 'Basic Metabolic Panel', result: 'Within normal limits', reference_range: 'Normal' },
    { name: 'Vitamin B12', result: '450 pg/mL', reference_range: '200-900 pg/mL' }
  ],
  'Coronary Artery Disease': [
    { name: 'Lipid Panel', result: 'LDL: 128 mg/dL', reference_range: '< 100 mg/dL' },
    { name: 'Troponin I', result: '< 0.01 ng/mL', reference_range: '< 0.04 ng/mL' },
    { name: 'BNP', result: '75 pg/mL', reference_range: '< 100 pg/mL' },
    { name: 'CRP', result: '2.1 mg/L', reference_range: '< 3.0 mg/L' },
    { name: 'HbA1c', result: '5.6%', reference_range: '< 5.7%' }
  ],
  'Heart Failure': [
    { name: 'BNP', result: '450 pg/mL', reference_range: '< 100 pg/mL' },
    { name: 'Basic Metabolic Panel', result: 'Sodium: 138 mEq/L, K: 4.2 mEq/L', reference_range: 'Na: 135-145 mEq/L, K: 3.5-5.0 mEq/L' },
    { name: 'CBC', result: 'Within normal limits', reference_range: 'Normal' },
    { name: 'Liver Function Tests', result: 'Within normal limits', reference_range: 'Normal' },
    { name: 'Magnesium', result: '1.9 mg/dL', reference_range: '1.7-2.2 mg/dL' }
  ],
  'Chronic Kidney Disease': [
    { name: 'Serum Creatinine', result: '1.8 mg/dL', reference_range: '0.6-1.2 mg/dL' },
    { name: 'BUN', result: '28 mg/dL', reference_range: '7-20 mg/dL' },
    { name: 'eGFR', result: '45 mL/min/1.73m²', reference_range: '> 60 mL/min/1.73m²' },
    { name: 'Parathyroid Hormone', result: '78 pg/mL', reference_range: '10-65 pg/mL' },
    { name: 'Albumin/Creatinine Ratio', result: '45 mg/g', reference_range: '< 30 mg/g' }
  ]
};

// Define common imaging studies for each condition
const imagingForConditions = {
  'Hypertension': [
    { type: 'Chest X-ray', description: 'Normal heart size without evidence of cardiomegaly.' },
    { type: 'Renal Ultrasound', description: 'Normal kidney size and echogenicity bilaterally. No evidence of renal artery stenosis.' },
    { type: 'Echocardiogram', description: 'Mild left ventricular hypertrophy. Ejection fraction 55%.' },
    { type: 'Carotid Ultrasound', description: 'Mild plaque formation without significant stenosis.' }
  ],
  'Diabetes Mellitus': [
    { type: 'Retinal Photography', description: 'Mild non-proliferative diabetic retinopathy in both eyes.' },
    { type: 'Foot X-ray', description: 'No evidence of osteomyelitis or Charcot arthropathy.' },
    { type: 'Abdominal Ultrasound', description: 'Mild hepatic steatosis consistent with fatty liver disease.' },
    { type: 'Renal Ultrasound', description: 'Normal kidney size bilaterally with normal cortical thickness.' }
  ],
  'COPD': [
    { type: 'Chest X-ray', description: 'Hyperinflated lungs with flattened diaphragm. Increased AP diameter.' },
    { type: 'CT Chest', description: 'Emphysematous changes predominantly in upper lobes. No evidence of mass lesions.' },
    { type: 'Ventilation/Perfusion Scan', description: 'Heterogeneous ventilation with matched perfusion defects.' },
    { type: 'Echocardiogram', description: 'Normal left ventricular function. No evidence of pulmonary hypertension.' }
  ],
  'Coronary Artery Disease': [
    { type: 'Echocardiogram', description: 'Ejection fraction 50%. Hypokinesis of inferolateral wall.' },
    { type: 'Coronary CT Angiogram', description: 'Moderate stenosis (50-70%) in the proximal LAD. Calcifications noted in multiple coronary vessels.' },
    { type: 'Nuclear Stress Test', description: 'Small reversible perfusion defect in the inferolateral wall, suggesting mild ischemia.' },
    { type: 'Carotid Ultrasound', description: 'Bilateral carotid plaque with 30% stenosis on the right and 20% on the left.' }
  ],
  'Heart Failure': [
    { type: 'Chest X-ray', description: 'Mild cardiomegaly with signs of pulmonary congestion.' },
    { type: 'Echocardiogram', description: 'Ejection fraction 35%. Global hypokinesis. Mild mitral regurgitation.' },
    { type: 'Cardiac MRI', description: 'Dilated left ventricle with reduced systolic function. No evidence of myocardial infarction.' },
    { type: 'Coronary Angiography', description: 'Non-obstructive coronary artery disease. No lesions >50%.' }
  ],
  'Stroke': [
    { type: 'Brain MRI', description: 'Acute infarct in the left middle cerebral artery territory. No hemorrhagic conversion.' },
    { type: 'Carotid Ultrasound', description: 'Significant stenosis (70%) in the left carotid artery. Right carotid has mild plaque.' },
    { type: 'CT Angiography of Head and Neck', description: 'Left M1 segment occlusion. Otherwise patent intracranial and extracranial vessels.' },
    { type: 'Echocardiogram', description: 'Normal left ventricular function. No intracardiac thrombus.' }
  ],
  'Chronic Kidney Disease': [
    { type: 'Renal Ultrasound', description: 'Bilateral decreased kidney size with increased echogenicity. No hydronephrosis.' },
    { type: 'Renal Doppler', description: 'Patent renal arteries bilaterally with normal resistive indices.' },
    { type: 'Abdominal CT', description: 'Atrophic kidneys bilaterally. No evidence of obstruction or mass lesions.' },
    { type: 'Chest X-ray', description: 'Clear lung fields. Normal cardiomediastinal silhouette.' }
  ]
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
  'Pathology Report',
  'Procedure Note',
  'Surgical Note',
  'Neurology Consult',
  'Cardiology Consult',
  'Pulmonology Consult',
  'Pre-op Evaluation'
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

// Function to generate realistic note content based on patient condition
function generateRealisticNoteContent(noteType: string, patientInfo: any, conditions: any[]): string {
  const conditionsList = conditions.map(c => c.name).join(", ");
  const age = patientInfo.age;
  const gender = patientInfo.gender === 'M' ? 'male' : 'female';
  const medications = patientInfo.medications || [];
  const medicationList = medications.map((med: any) => `${med.name} ${med.dosage} ${med.frequency}`).join(", ");
  
  // Basic templates for different note types
  switch (noteType) {
    case 'SOAP Note':
      return `SUBJECTIVE:
Patient is a ${age}-year-old ${gender} with history of ${conditionsList} presenting for follow-up. ${getRandomItem([
        "Patient reports feeling generally well since last visit.",
        "Patient reports some improvement in symptoms since medication adjustment.",
        "Patient continues to experience occasional symptoms but overall stable.",
        "Patient notes some worsening of symptoms over the past week."
      ])}

OBJECTIVE:
Vitals: BP ${getRandomInt(110, 140)}/${getRandomInt(70, 90)}, HR ${getRandomInt(65, 90)}, RR ${getRandomInt(12, 20)}, Temp ${(getRandomInt(973, 990) / 10).toFixed(1)}°F, SpO2 ${getRandomInt(95, 100)}% on RA
General: ${getRandomItem([
        "Alert and oriented x3, in no acute distress",
        "Well-appearing, cooperative with exam",
        "Comfortable, answering questions appropriately"
      ])}
${getRandomItem([
        "Cardiovascular: Regular rate and rhythm, normal S1/S2, no murmurs/rubs/gallops",
        "Respiratory: Clear to auscultation bilaterally, no wheezes or crackles",
        "Neurological: CN II-XII intact, strength 5/5 in all extremities, sensation intact"
      ])}
${getRandomItem([
        "Abdominal: Soft, non-tender, non-distended, normal bowel sounds",
        "Musculoskeletal: Full range of motion in all joints, no edema",
        "Skin: No rashes, lesions, or areas of concern"
      ])}

ASSESSMENT:
1. ${conditions[0]?.name || 'Primary diagnosis'}: ${getRandomItem([
        "Stable on current regimen",
        "Improved since last visit",
        "Mild exacerbation",
        "Well-controlled"
      ])}
${conditions[1] ? `2. ${conditions[1].name}: ${getRandomItem([
        "Stable on current regimen",
        "Improved since last visit",
        "Mild exacerbation",
        "Well-controlled"
      ])}` : ''}
${conditions[2] ? `3. ${conditions[2].name}: ${getRandomItem([
        "Stable on current regimen",
        "Improved since last visit",
        "Mild exacerbation",
        "Well-controlled"
      ])}` : ''}

PLAN:
1. Continue ${medicationList || "current medications"}
2. ${getRandomItem([
        "Follow up in 3 months",
        "Obtain labs prior to next visit",
        "Referral to specialist for further evaluation",
        "Lifestyle modifications discussed"
      ])}
3. ${getRandomItem([
        "Patient educated on disease management",
        "Reviewed warning signs requiring immediate attention",
        "Encouraged medication compliance",
        "Discussed importance of diet and exercise"
      ])}`;

    case 'Progress Note':
      return `Progress Note

Subjective: 
Patient is a ${age}-year-old ${gender} with past medical history significant for ${conditionsList} seen today for follow up. ${getRandomItem([
        "Patient reports adherence to medication regimen.",
        "Patient notes some improvement in symptoms.",
        "Patient reports occasional breakthrough symptoms.",
        "Patient missed some medication doses due to side effects."
      ])}

Objective:
Vital signs stable with BP ${getRandomInt(110, 140)}/${getRandomInt(70, 90)}, pulse ${getRandomInt(65, 90)}, temperature ${(getRandomInt(973, 990) / 10).toFixed(1)}°F
Physical exam ${getRandomItem([
        "unchanged from previous visit",
        "shows mild improvement",
        "reveals no acute findings",
        "notable for minimal changes"
      ])}

Assessment:
${conditions.map((condition, i) => `${i+1}. ${condition.name}: ${getRandomItem([
        "Stable",
        "Improved",
        "Adequately controlled",
        "Requires closer monitoring"
      ])}`).join('\n')}

Plan:
1. Continue ${medicationList || "current medications"}
2. ${getRandomItem([
        "Follow up in 3 months",
        "Obtain repeat labs in 2 weeks",
        "Consider adjustment of medication if symptoms persist",
        "Referral to specialist"
      ])}
3. Reinforce importance of ${getRandomItem([
        "medication adherence",
        "dietary modifications",
        "regular exercise",
        "monitoring symptoms"
      ])}`;

    case 'H&P':
      return `History & Physical

Chief Complaint: "${getRandomItem([
        "Follow-up for chronic conditions",
        "Annual physical exam",
        "Evaluation of new symptoms",
        "Medication review"
      ])}"

HPI: Patient is a ${age}-year-old ${gender} with past medical history of ${conditionsList} presenting for ${getRandomItem([
        "routine follow-up",
        "evaluation after recent hospitalization",
        "annual check-up",
        "management of chronic conditions"
      ])}. ${getRandomItem([
        "No acute concerns today.",
        "Reports generally feeling well.",
        "Has had stable symptoms over past several months.",
        "Notes gradual improvement with current regimen."
      ])}

Past Medical History: ${conditionsList}

Medications: ${medicationList || "None"}

Allergies: ${getRandomItem(["NKDA", "Penicillin (rash)", "Sulfa (hives)", "Latex (rash)"])}

Social History: ${getRandomItem([
        "Never smoker, occasional alcohol use",
        "Former smoker, quit 10 years ago, social alcohol use",
        "No tobacco, alcohol, or illicit drug use",
        "Current smoker (1/2 pack per day), rare alcohol use"
      ])}

Family History: ${getRandomItem([
        "Father with hypertension, mother with diabetes",
        "No significant family history of cardiovascular disease",
        "Sister with breast cancer, father with colon cancer",
        "Family history noncontributory"
      ])}

Review of Systems:
General: ${getRandomItem(["No fever, weight loss, or fatigue", "Reports occasional fatigue", "Denies recent changes in weight or appetite"])}
Cardiovascular: ${getRandomItem(["Denies chest pain, palpitations, or edema", "Occasional palpitations", "No chest pain or pressure"])}
Respiratory: ${getRandomItem(["No shortness of breath or cough", "Occasional dry cough", "No dyspnea on exertion"])}
Gastrointestinal: ${getRandomItem(["No abdominal pain, nausea, or changes in bowel habits", "Occasional heartburn", "Regular bowel movements"])}
Other systems reviewed and negative.

Physical Examination:
Vitals: BP ${getRandomInt(110, 140)}/${getRandomInt(70, 90)}, HR ${getRandomInt(65, 90)}, RR ${getRandomInt(12, 20)}, Temp ${(getRandomInt(973, 990) / 10).toFixed(1)}°F, SpO2 ${getRandomInt(95, 100)}% on RA
General: ${getRandomItem(["Alert and oriented, well-appearing", "No acute distress", "Well-nourished and well-developed"])}
HEENT: ${getRandomItem(["Normocephalic, atraumatic", "Pupils equal, round, and reactive to light", "Oropharynx clear"])}
Cardiovascular: ${getRandomItem(["Regular rate and rhythm", "No murmurs, gallops, or rubs", "Normal S1, S2"])}
Respiratory: ${getRandomItem(["Clear to auscultation bilaterally", "No wheezes, rales, or rhonchi", "Good air entry"])}
Abdominal: ${getRandomItem(["Soft, non-tender, non-distended", "Normoactive bowel sounds", "No hepatosplenomegaly"])}
Extremities: ${getRandomItem(["No edema or cyanosis", "Pulses 2+ throughout", "No clubbing or cyanosis"])}
Neurological: ${getRandomItem(["Alert and oriented x3", "CN II-XII intact", "Motor and sensory intact"])}

Assessment/Plan:
${conditions.map((condition, i) => `${i+1}. ${condition.name}: ${getRandomItem([
        "Continue current management",
        "Adjust medication regimen",
        "Order additional testing",
        "Refer to specialist"
      ])}`).join('\n')}

Follow-up in ${getRandomInt(1, 6)} months.`;

    case 'Consultation Note':
      return `Consultation Note

Reason for Consultation: Evaluation and management recommendations for ${getRandomItem(conditions).name}

History of Present Illness:
${age}-year-old ${gender} with history of ${conditionsList} referred for ${getRandomItem([
        "specialized management",
        "further evaluation",
        "treatment recommendations",
        "preoperative assessment"
      ])}. ${getRandomItem([
        "Patient reports gradual onset of symptoms over past several months.",
        "Recent exacerbation of chronic condition prompted referral.",
        "Primary care provider noted worsening trends in lab values.",
        "Patient has failed first-line therapy."
      ])}

Past Medical History: ${conditionsList}

Medications: ${medicationList || "None"}

Allergies: ${getRandomItem(["NKDA", "Penicillin (rash)", "Sulfa (hives)", "Contrast dye (anaphylaxis)"])}

Physical Examination:
Vital signs stable. ${getRandomItem([
        "Examination focused on cardiovascular system.",
        "Detailed neurological examination performed.",
        "Comprehensive respiratory assessment conducted.",
        "Thorough musculoskeletal evaluation completed."
      ])} ${getRandomItem([
        "No acute findings on examination.",
        "Physical exam consistent with provided history.",
        "Examination reveals findings typical for condition.",
        "Several pertinent positive findings noted and documented below."
      ])}

Assessment:
After careful review of the history, physical examination, and available records, assessment is as follows:
${conditions.map((condition, i) => `${i+1}. ${condition.name}: ${getRandomItem([
        "Appears adequately controlled on current regimen",
        "Suboptimally managed with current approach",
        "Recent exacerbation likely due to identified triggers",
        "Stable but would benefit from medication adjustment"
      ])}`).join('\n')}

Recommendations:
1. ${getRandomItem([
        "Adjust medication regimen as detailed below",
        "Continue current medications with close monitoring",
        "Add additional agent to optimize management",
        "Taper and discontinue ineffective medications"
      ])}
2. ${getRandomItem([
        "Additional diagnostic testing recommended",
        "Follow-up imaging to monitor response",
        "Laboratory monitoring to assess therapeutic effect",
        "Functional testing to evaluate capacity"
      ])}
3. ${getRandomItem([
        "Follow-up in 4 weeks to assess response",
        "Return to referring physician with above recommendations",
        "Schedule for procedure as outlined",
        "Enroll in specialized education program"
      ])}

Thank you for the opportunity to participate in the care of this patient.`;

    case 'Discharge Summary':
      return `Discharge Summary

Date of Admission: ${new Date(Date.now() - getRandomInt(3, 14) * 24 * 60 * 60 * 1000).toISOString().split('T')[0]}
Date of Discharge: ${new Date().toISOString().split('T')[0]}

Admission Diagnosis:
1. ${getRandomItem([
        "Acute exacerbation of " + (conditions[0]?.name || "chronic condition"),
        "Uncontrolled " + (conditions[0]?.name || "primary diagnosis"),
        "Suspected " + (conditions[0]?.name || "acute condition"),
        "Symptomatic " + (conditions[0]?.name || "underlying condition")
      ])}
2. ${conditions[1]?.name || "Secondary diagnosis"}

Discharge Diagnosis:
1. ${conditions[0]?.name || "Primary diagnosis"}
2. ${conditions[1]?.name || "Secondary diagnosis"}
${conditions[2] ? "3. " + conditions[2].name : ""}

Hospital Course:
Patient is a ${age}-year-old ${gender} with history of ${conditionsList} who was admitted for ${getRandomItem([
        "acute exacerbation of chronic condition",
        "diagnostic evaluation",
        "management of acute symptoms",
        "stabilization and treatment"
      ])}. ${getRandomItem([
        "Initial treatment included IV medications and supportive care.",
        "Diagnostic workup was performed including laboratory tests and imaging.",
        "Consultation with specialists was obtained for management recommendations.",
        "Patient required intensive monitoring during initial hospital phase."
      ])} ${getRandomItem([
        "Patient showed gradual improvement with instituted measures.",
        "Response to therapy was noted by hospital day 2.",
        "Clinical status stabilized after adjustment of medications.",
        "Symptoms resolved with appropriate intervention."
      ])}

Procedures Performed:
${getRandomItem([
        "None",
        "Echocardiogram",
        "Chest radiography",
        "CT scan",
        "Diagnostic paracentesis",
        "Bronchoscopy"
      ])}

Consultations:
${getRandomItem([
        "Cardiology",
        "Pulmonology",
        "Infectious Disease",
        "Nephrology",
        "None"
      ])}

Discharge Medications:
${medicationList || "Medications unchanged from admission"}

Condition at Discharge: ${getRandomItem([
        "Stable",
        "Improved",
        "Significantly improved from admission",
        "Stable but requires close follow-up"
      ])}

Discharge Instructions:
1. Follow up with primary care provider in 1-2 weeks
2. Resume regular diet
3. Activity as tolerated
4. Continue prescribed medications as directed
5. Return to emergency department for ${getRandomItem([
        "fever greater than 101°F",
        "worsening shortness of breath",
        "chest pain",
        "new or worsening symptoms"
      ])}

Follow-up Appointments:
1. Primary Care: Within 1-2 weeks
${getRandomItem([
        "2. Cardiology: In 2 weeks",
        "2. Pulmonology: In 3 weeks",
        "2. Endocrinology: In 4 weeks",
        ""
      ])}`;

    default:
      return `Clinical Note: ${noteType}

Patient: ${age}-year-old ${gender} with history of ${conditionsList}

Subjective: Patient presents for evaluation of ${getRandomItem(conditions).name}. ${getRandomItem([
        "Reports stable symptoms on current regimen.",
        "Notes gradual improvement since last visit.",
        "Describes occasional breakthrough symptoms.",
        "Expresses concerns about medication side effects."
      ])}

Objective: Physical examination reveals ${getRandomItem([
        "stable findings compared to prior visits",
        "improvement in previously noted abnormalities",
        "expected findings consistent with diagnosis",
        "no acute changes"
      ])}.

Assessment: ${getRandomItem([
        "Condition appears stable on current management plan.",
        "Patient showing improvement with current therapeutic approach.",
        "Findings consistent with well-controlled chronic condition.",
        "Some concerns about optimal control of symptoms."
      ])}

Plan: ${getRandomItem([
        "Continue current medications without changes.",
        "Minor adjustment to medication dosing as noted below.",
        "Additional diagnostic testing to be scheduled.",
        "Follow-up visit in 3 months to reassess."
      ])}`;
  }
}

// Function to generate notes for a patient based on their conditions
async function generatePatientNotes(patientId: string, conditions: any[], patientInfo: any, dataPreference: string = 'full', richness: number = 10): Promise<any[]> {
  // Generate a random number of notes based on record richness (1-20)
  const minNotes = Math.max(1, Math.floor(richness / 3));
  const maxNotes = Math.min(20, richness * 2);
  const noteCount = getRandomInt(minNotes, maxNotes);
  const notes = [];
  
  // If we have the OpenAI API key and AI generation is requested, use it for some notes
  const useAI = (!!openAIApiKey) && (dataPreference === 'ai' || dataPreference === 'full');
  
  // Get the current date
  const now = new Date();
  
  // Sort note dates from newest to oldest, spread across last 2 years
  const noteDates = [];
  const twoYearsAgo = new Date(now);
  twoYearsAgo.setFullYear(now.getFullYear() - 2);
  
  for (let i = 0; i < noteCount; i++) {
    // Spread dates across the two year period
    const segment = (now.getTime() - twoYearsAgo.getTime()) / noteCount;
    const randomOffset = Math.random() * segment;
    const noteDate = new Date(twoYearsAgo.getTime() + (segment * i) + randomOffset);
    noteDates.push(noteDate);
  }
  
  // Sort dates from newest to oldest
  noteDates.sort((a, b) => b.getTime() - a.getTime());
  
  // Determine what proportion of notes should use AI vs templates based on richness
  // Higher richness = more AI-generated notes for better quality
  const aiProportion = richness / 25; // 0.04 to 1.0
  
  for (let i = 0; i < noteCount; i++) {
    // Choose note type with some bias toward common types
    const noteType = i % 3 === 0 ? 'SOAP Note' : 
                    i % 5 === 0 ? 'H&P' : 
                    i % 7 === 0 ? 'Consultation Note' :
                    i % 11 === 0 ? 'Discharge Summary' :
                    getRandomItem(noteTypes);
    
    const noteDate = noteDates[i].toISOString().split('T')[0];
    
    let noteTitle = `${noteType} - ${noteDate}`;
    if (noteType === 'Progress Note') {
      noteTitle = `Follow-up ${noteType} - ${noteDate}`;
    } else if (noteType === 'Consultation Note') {
      const specialties = ['Cardiology', 'Neurology', 'Endocrinology', 'Orthopedics', 'Pulmonology'];
      noteTitle = `${getRandomItem(specialties)} ${noteType} - ${noteDate}`;
    }
    
    let noteContent = '';
    
    // Determine whether to use AI or template for this note
    const useAIForThisNote = useAI && (Math.random() < aiProportion || i === 0); // Always use AI for at least the first note if enabled
    
    if (useAIForThisNote) {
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
        noteContent = generateRealisticNoteContent(noteType, patientInfo, conditions);
      }
    } else {
      // Use template generation
      noteContent = generateRealisticNoteContent(noteType, patientInfo, conditions);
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

// Function to enhance patient record with additional data
async function enhancePatientRecord(patientId: string, recordRichness: number = 10, dataSource: string = 'full') {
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
    
    // Scale the number of conditions based on record richness (1-25 scale)
    // Higher richness = more conditions
    const maxPrimaryConditions = Math.max(1, Math.min(4, Math.floor(recordRichness / 5)));
    
    if (primaryConditions.length === 0) {
      // No existing conditions, create primary conditions
      const possiblePrimaryConditions = Object.keys(comorbidities);
      const numPrimaryConditions = getRandomInt(1, maxPrimaryConditions);
      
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
    
    // Add comorbidities for primary conditions
    // Scale the number of comorbidities based on record richness
    const maxComorbidityCount = Math.max(1, Math.min(8, Math.floor(recordRichness / 3)));
    const comorbidityCount = getRandomInt(Math.max(1, maxComorbidityCount - 2), maxComorbidityCount);
    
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
    
    // Generate medications for conditions (scaled by richness)
    // Higher richness = more medications per condition
    const maxMedsPerCondition = Math.max(1, Math.min(3, Math.ceil(recordRichness / 8)));
    
    const medications = [];
    const addedMedications = new Set();
    
    for (const condition of allConditions) {
      if (medicationsForConditions[condition.name]) {
        const possibleMeds = medicationsForConditions[condition.name];
        const medCount = getRandomInt(1, Math.min(maxMedsPerCondition, possibleMeds.length));
        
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
    
    // Generate lab tests for conditions (scaled by richness)
    // Higher richness = more labs
    const maxLabsTotal = Math.max(2, Math.min(15, recordRichness));
    
    const labTests = [];
    const addedLabs = new Set();
    
    // Generate labs per condition
    for (const condition of allConditions) {
      if (labTestsForConditions[condition.name]) {
        const possibleLabs = labTestsForConditions[condition.name];
        const labCount = getRandomInt(1, Math.min(3, possibleLabs.length));
        
        for (let i = 0; i < labCount; i++) {
          const lab = possibleLabs[i % possibleLabs.length];
          
          // Skip if we've already added this lab test or reached max labs
          if (addedLabs.has(lab.name) || labTests.length >= maxLabsTotal) {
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
          if (labTests.length >= maxLabsTotal) {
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
    
    // Generate imaging studies for conditions (scaled by richness)
    // Higher richness = more imaging
    const maxImagingTotal = Math.max(1, Math.min(8, Math.floor(recordRichness / 3)));
    
    const imagingStudies = [];
    const addedImaging = new Set();
    
    for (const condition of allConditions) {
      if (imagingForConditions[condition.name]) {
        const possibleImaging = imagingForConditions[condition.name];
        const imagingCount = getRandomInt(1, Math.min(2, possibleImaging.length));
        
        for (let i = 0; i < imagingCount; i++) {
          const imaging = possibleImaging[i % possibleImaging.length];
          
          // Skip if we've already added this imaging study or reached max
          if (addedImaging.has(imaging.type) || imagingStudies.length >= maxImagingTotal) {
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
          if (imagingStudies.length >= maxImagingTotal) {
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
    
    // Update patient info with medications for note generation
    patientInfo.medications = medications;
    
    // Generate clinical notes
    const notes = await generatePatientNotes(patientId, [...primaryConditions, ...comorbidityConditions], patientInfo, dataSource, recordRichness);
    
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
    const { patientIds, recordRichness = 10, dataSource = 'full' } = await req.json();
    
    if (!patientIds || !Array.isArray(patientIds) || patientIds.length === 0) {
      throw new Error('Invalid or missing patientIds array');
    }
    
    // Validate and normalize parameters
    const normalizedRichness = Math.max(1, Math.min(25, recordRichness));
    const validDataSource = ['full', 'templates', 'ai'].includes(dataSource) ? dataSource : 'full';
    
    const results = [];
    const errors = [];
    
    console.log(`Enhancing ${patientIds.length} patient records with richness level ${normalizedRichness} using data source: ${validDataSource}`);
    
    // Process each patient
    for (const patientId of patientIds) {
      try {
        const result = await enhancePatientRecord(patientId, normalizedRichness, validDataSource);
        results.push(result);
        console.log(`Enhanced record for patient ${patientId}`);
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
        message: `Enhanced ${results.length} patient records with richness level ${normalizedRichness}. ${errors.length} errors occurred.`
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
