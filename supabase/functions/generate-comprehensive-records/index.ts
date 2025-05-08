
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

// CORS headers for browser requests
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Types for better code organization
type PatientRecord = {
  id: string;
  first_name: string;
  last_name: string;
  date_of_birth: string;
  gender: string;
  mrn: string;
};

serve(async (req: Request) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Create a Supabase client
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      {
        global: { headers: { Authorization: req.headers.get("Authorization")! } },
        auth: { persistSession: false },
      }
    );

    // Parse request body
    const { patientIds, recordRichness = 10, dataSource = 'full' } = await req.json();

    if (!patientIds || !Array.isArray(patientIds) || patientIds.length === 0) {
      return new Response(
        JSON.stringify({ error: "Missing or invalid patientIds parameter" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
      );
    }

    // Process each patient
    const results = [];
    for (const patientId of patientIds) {
      console.log(`Enhancing records for patient ID: ${patientId}`);
      
      // Fetch patient data
      const { data: patientData, error: patientError } = await supabaseClient
        .from("patients")
        .select("*")
        .eq("id", patientId)
        .single();

      if (patientError || !patientData) {
        console.error(`Error fetching patient data: ${patientError?.message || "Patient not found"}`);
        results.push({
          patientId,
          success: false,
          error: patientError?.message || "Patient not found"
        });
        continue;
      }

      // Generate enhanced patient records
      const enhancedData = await generateEnhancedRecords(supabaseClient, patientData, recordRichness, dataSource);
      
      results.push({
        patientId,
        success: true,
        patientName: `${patientData.first_name} ${patientData.last_name}`,
        addedData: enhancedData
      });
    }

    return new Response(
      JSON.stringify({ results }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error in comprehensive record generation:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
});

/**
 * Generate comprehensive patient records
 */
async function generateEnhancedRecords(
  supabase: any,
  patient: PatientRecord,
  recordRichness: number,
  dataSource: string
): Promise<any> {
  const patientId = patient.id;
  const patientName = `${patient.first_name} ${patient.last_name}`;
  const patientDOB = new Date(patient.date_of_birth);
  const patientGender = patient.gender;
  const patientAge = Math.floor((new Date().getTime() - patientDOB.getTime()) / (365.25 * 24 * 60 * 60 * 1000));

  console.log(`Generating enhanced records for ${patientName}, Age: ${patientAge}, Gender: ${patientGender}`);
  
  // Track what we add to the patient record
  const addedData = {
    conditions: 0,
    medications: 0,
    labs: 0,
    imaging: 0,
    notes: 0
  };

  // Calculate the number of items to generate based on richness setting and add randomness
  // recordRichness is 1-25 scale that user selected
  // Scale from 1-25 to different ranges for different record types
  const getRandomAmount = (baseMin: number, baseMax: number, ageMultiplier = 0.05) => {
    // Age factor: older patients tend to have more medical records
    const ageFactor = Math.min(1.5, Math.max(0.5, patientAge * ageMultiplier / 10));
    
    // Richness factor: converts 1-25 scale to 0.2-2.5 multiplier
    const richnessFactor = recordRichness / 10;
    
    // Calculate adjusted range
    const adjustedMin = Math.ceil(baseMin * richnessFactor * ageFactor);
    const adjustedMax = Math.ceil(baseMax * richnessFactor * ageFactor);
    
    // Return random number in range
    return Math.floor(Math.random() * (adjustedMax - adjustedMin + 1)) + adjustedMin;
  };

  // Get the number of conditions, medications, labs, imaging studies, and notes to generate
  const conditionsCount = getRandomAmount(1, 8, 0.08); // More conditions for older patients
  const medicationsCount = getRandomAmount(2, 10, 0.07);
  const labsCount = getRandomAmount(3, 15, 0.06);
  const imagingCount = getRandomAmount(1, 5, 0.04);
  // Increased maximum notes to 250, but ensuring a reasonable distribution
  // based on richness factor and patient age
  const notesCount = Math.min(250, getRandomAmount(5, 40 * (recordRichness / 10), 0.1));

  console.log(`Planning to generate: ${conditionsCount} conditions, ${medicationsCount} medications, ${labsCount} labs, ${imagingCount} imaging studies, ${notesCount} notes`);

  // Generate conditions based on patient demographics
  await generateConditions(supabase, patient, conditionsCount, dataSource);
  addedData.conditions = conditionsCount;

  // Generate medications based on conditions
  await generateMedications(supabase, patient, medicationsCount, dataSource);
  addedData.medications = medicationsCount;

  // Generate lab results
  await generateLabs(supabase, patient, labsCount, dataSource);
  addedData.labs = labsCount;

  // Generate imaging studies
  await generateImaging(supabase, patient, imagingCount, dataSource);
  addedData.imaging = imagingCount;

  // Generate clinical notes - now with enhanced realism and longitudinal aspect
  await generateNotes(supabase, patient, notesCount, dataSource);
  addedData.notes = notesCount;

  return addedData;
}

/**
 * Generate realistic conditions for a patient
 */
async function generateConditions(supabase: any, patient: PatientRecord, count: number, dataSource: string) {
  // Common conditions by age group and gender
  const conditionsByDemographic: Record<string, Record<string, string[]>> = {
    "M": {
      "child": ["Asthma", "Otitis Media", "ADHD", "Eczema", "Upper Respiratory Infection"],
      "adolescent": ["Acne", "Sports Injury", "Anxiety", "Obesity", "Depression"],
      "young_adult": ["Hypertension", "Anxiety", "Depression", "Back Pain", "Obesity"],
      "middle_age": ["Hypertension", "Type 2 Diabetes", "Hyperlipidemia", "Obesity", "Back Pain", "GERD"],
      "senior": ["Hypertension", "Coronary Artery Disease", "Type 2 Diabetes", "Osteoarthritis", "BPH", "COPD"]
    },
    "F": {
      "child": ["Asthma", "Otitis Media", "UTI", "Eczema", "Upper Respiratory Infection"],
      "adolescent": ["Acne", "Anxiety", "Depression", "Iron Deficiency Anemia", "Menstrual Disorders"],
      "young_adult": ["Anxiety", "Depression", "Hypothyroidism", "Migraine", "PCOS"],
      "middle_age": ["Hypertension", "Hypothyroidism", "Anxiety", "Depression", "Fibromyalgia", "Migraine"],
      "senior": ["Hypertension", "Osteoporosis", "Hypothyroidism", "Osteoarthritis", "Depression", "Alzheimer's Disease"]
    }
  };

  // Common comorbidities
  const comorbidities: Record<string, string[]> = {
    "Hypertension": ["Hyperlipidemia", "Type 2 Diabetes", "Coronary Artery Disease", "Chronic Kidney Disease", "Obesity"],
    "Type 2 Diabetes": ["Hypertension", "Hyperlipidemia", "Obesity", "Coronary Artery Disease", "Diabetic Neuropathy"],
    "COPD": ["Hypertension", "Coronary Artery Disease", "Osteoporosis", "Depression", "Sleep Apnea"],
    "Asthma": ["Allergic Rhinitis", "Eczema", "GERD", "Obesity", "Sinusitis"],
    "Depression": ["Anxiety", "Insomnia", "Chronic Pain", "Substance Abuse", "Hypothyroidism"]
  };

  const patientDOB = new Date(patient.date_of_birth);
  const patientAge = Math.floor((new Date().getTime() - patientDOB.getTime()) / (365.25 * 24 * 60 * 60 * 1000));
  const gender = patient.gender === "M" ? "M" : "F";
  
  // Determine age group
  let ageGroup = "young_adult";
  if (patientAge < 13) ageGroup = "child";
  else if (patientAge < 20) ageGroup = "adolescent";
  else if (patientAge < 40) ageGroup = "young_adult";
  else if (patientAge < 65) ageGroup = "middle_age";
  else ageGroup = "senior";

  // Get potential conditions for this demographic
  const potentialConditions = conditionsByDemographic[gender][ageGroup];
  
  // Generate onset dates within a reasonable range
  const generateOnsetDate = () => {
    const now = new Date();
    // Random time between 0 and 15 years ago, but not before patient was born
    const maxYearsAgo = Math.min(15, patientAge);
    const yearsAgo = Math.random() * maxYearsAgo;
    const onsetDate = new Date(now.getFullYear() - yearsAgo, 
                              Math.floor(Math.random() * 12), 
                              Math.floor(Math.random() * 28) + 1);
    return onsetDate.toISOString().split('T')[0];
  };

  // Select primary conditions first
  const selectedConditions = [];
  for (let i = 0; i < Math.min(count, potentialConditions.length); i++) {
    if (Math.random() < 0.7) { // 70% chance to pick from age/gender appropriate list
      const condition = potentialConditions[Math.floor(Math.random() * potentialConditions.length)];
      if (!selectedConditions.includes(condition)) {
        selectedConditions.push(condition);
      }
    }
  }

  // Fill remaining slots with comorbidities or random conditions
  while (selectedConditions.length < count) {
    // Check if we can add comorbidities based on existing conditions
    let comorbidityAdded = false;
    for (const condition of selectedConditions) {
      if (comorbidities[condition] && Math.random() < 0.8) { // 80% chance to add comorbidity if available
        const possibleComorbidities = comorbidities[condition];
        const comorbidity = possibleComorbidities[Math.floor(Math.random() * possibleComorbidities.length)];
        if (!selectedConditions.includes(comorbidity)) {
          selectedConditions.push(comorbidity);
          comorbidityAdded = true;
          break;
        }
      }
    }

    // If no comorbidity was added, add a random condition
    if (!comorbidityAdded) {
      // List of common conditions across all demographics
      const commonConditions = [
        "Hypertension", "Hyperlipidemia", "Obesity", "GERD", "Allergic Rhinitis",
        "Insomnia", "Anxiety", "Depression", "Vitamin D Deficiency", "Migraine"
      ];
      const randomCondition = commonConditions[Math.floor(Math.random() * commonConditions.length)];
      if (!selectedConditions.includes(randomCondition)) {
        selectedConditions.push(randomCondition);
      }
    }

    // Break if we've tried too many times (avoid infinite loop)
    if (selectedConditions.length >= count) break;
  }

  // Store conditions in database
  for (const conditionName of selectedConditions) {
    const status = Math.random() < 0.7 ? "active" : "resolved";
    const onsetDate = generateOnsetDate();

    const { error } = await supabase
      .from("conditions")
      .insert({
        patient_id: patient.id,
        name: conditionName,
        status: status,
        onset_date: onsetDate
      });

    if (error) console.error(`Error creating condition: ${error.message}`);
  }
}

/**
 * Generate medications for a patient based on their conditions
 */
async function generateMedications(supabase: any, patient: PatientRecord, count: number, dataSource: string) {
  // First, fetch patient's conditions
  const { data: conditions, error: conditionsError } = await supabase
    .from("conditions")
    .select("*")
    .eq("patient_id", patient.id);

  if (conditionsError) {
    console.error(`Error fetching conditions: ${conditionsError.message}`);
    return;
  }

  // Medication options by condition
  const medicationsByCondition: Record<string, string[]> = {
    "Hypertension": ["Lisinopril 10mg daily", "Losartan 50mg daily", "Amlodipine 5mg daily", "Hydrochlorothiazide 25mg daily", "Metoprolol 50mg twice daily"],
    "Type 2 Diabetes": ["Metformin 500mg twice daily", "Glipizide 10mg daily", "Januvia 100mg daily", "Jardiance 10mg daily", "Ozempic 0.5mg weekly"],
    "Hyperlipidemia": ["Atorvastatin 20mg daily", "Simvastatin 40mg daily", "Pravastatin 40mg daily", "Rosuvastatin 10mg daily", "Ezetimibe 10mg daily"],
    "Asthma": ["Albuterol HFA 90mcg 2 puffs q4-6h PRN", "Fluticasone/Salmeterol 250/50 1 puff twice daily", "Montelukast 10mg daily", "Budesonide/Formoterol 160/4.5mcg 2 puffs twice daily"],
    "COPD": ["Tiotropium 18mcg 1 capsule daily", "Fluticasone/Salmeterol 250/50 1 puff twice daily", "Albuterol HFA 90mcg 2 puffs q4-6h PRN", "Ipratropium/Albuterol 0.5/2.5mg nebulizer q6h PRN"],
    "Depression": ["Sertraline 50mg daily", "Fluoxetine 20mg daily", "Escitalopram 10mg daily", "Bupropion XL 150mg daily", "Venlafaxine XR 75mg daily"],
    "Anxiety": ["Sertraline 50mg daily", "Escitalopram 10mg daily", "Buspirone 10mg twice daily", "Venlafaxine XR 75mg daily", "Lorazepam 0.5mg PRN anxiety"],
    "GERD": ["Omeprazole 20mg daily", "Pantoprazole 40mg daily", "Famotidine 20mg twice daily", "Ranitidine 150mg twice daily", "Esomeprazole 40mg daily"],
    "Hypothyroidism": ["Levothyroxine 50mcg daily", "Levothyroxine 75mcg daily", "Levothyroxine 88mcg daily", "Levothyroxine 100mcg daily", "Levothyroxine 112mcg daily"],
    "Osteoarthritis": ["Acetaminophen 500mg 2 tablets q6h PRN pain", "Ibuprofen 600mg three times daily with food", "Meloxicam 7.5mg daily", "Diclofenac 1% gel apply to affected area four times daily", "Celecoxib 200mg daily"],
    "Migraine": ["Sumatriptan 50mg PRN at migraine onset", "Rizatriptan 10mg PRN at migraine onset", "Propranolol 80mg daily", "Topiramate 100mg daily", "Amitriptyline 25mg at bedtime"],
    "Allergic Rhinitis": ["Cetirizine 10mg daily", "Loratadine 10mg daily", "Fluticasone nasal spray 50mcg 2 sprays each nostril daily", "Fexofenadine 180mg daily", "Montelukast 10mg daily"],
    "Insomnia": ["Trazodone 50mg at bedtime PRN", "Zolpidem 5mg at bedtime PRN", "Eszopiclone 2mg at bedtime PRN", "Melatonin 3mg at bedtime", "Diphenhydramine 25mg at bedtime PRN"],
    "Pain": ["Acetaminophen 500mg 2 tablets q6h PRN pain", "Ibuprofen 600mg three times daily with food", "Gabapentin 300mg three times daily", "Tramadol 50mg q6h PRN pain", "Duloxetine 60mg daily"],
    "Seizure Disorder": ["Levetiracetam 500mg twice daily", "Lamotrigine 100mg twice daily", "Valproic acid 500mg twice daily", "Carbamazepine 200mg twice daily", "Phenytoin 100mg three times daily"],
    "Atrial Fibrillation": ["Apixaban 5mg twice daily", "Warfarin 5mg daily", "Metoprolol 50mg twice daily", "Diltiazem CD 120mg daily", "Amiodarone 200mg daily"],
    "BPH": ["Tamsulosin 0.4mg daily", "Finasteride 5mg daily", "Alfuzosin 10mg daily", "Dutasteride 0.5mg daily", "Silodosin 8mg daily"],
    "Osteoporosis": ["Alendronate 70mg weekly", "Calcium carbonate 500mg + Vitamin D 400 IU twice daily", "Risedronate 35mg weekly", "Ibandronate 150mg monthly", "Denosumab 60mg subcutaneously every 6 months"],
    "Obesity": ["Phentermine 37.5mg daily", "Contrave 8/90mg 2 tablets twice daily", "Orlistat 120mg with meals", "Liraglutide 3mg subcutaneously daily", "Wegovy 0.25mg subcutaneously weekly"]
  };

  // Common maintenance medications
  const commonMedications = [
    "Aspirin 81mg daily",
    "Multivitamin daily", 
    "Vitamin D3 2000IU daily",
    "Calcium 500mg + Vitamin D 400 IU daily",
    "Fish Oil 1000mg daily",
    "Melatonin 3mg at bedtime"
  ];

  // Generate start dates for medications
  const generateStartDate = (conditionOnset: string | null) => {
    if (conditionOnset) {
      // Start medication within 3 months after condition onset
      const onsetDate = new Date(conditionOnset);
      const daysAfterOnset = Math.floor(Math.random() * 90); // 0-90 days
      const startDate = new Date(onsetDate);
      startDate.setDate(onsetDate.getDate() + daysAfterOnset);
      return startDate.toISOString().split('T')[0];
    } else {
      // Random date within last 5 years if no condition onset
      const now = new Date();
      const daysAgo = Math.floor(Math.random() * 365 * 5); // 0-5 years
      const startDate = new Date(now);
      startDate.setDate(now.getDate() - daysAgo);
      return startDate.toISOString().split('T')[0];
    }
  };

  // Generate end dates for some medications
  const generateEndDate = (startDate: string) => {
    if (Math.random() < 0.8) return null; // 80% of medications are still active

    const start = new Date(startDate);
    const now = new Date();
    const maxDaysAfterStart = (now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24);
    const daysAfterStart = Math.floor(Math.random() * maxDaysAfterStart);
    
    const endDate = new Date(start);
    endDate.setDate(start.getDate() + daysAfterStart);
    return endDate.toISOString().split('T')[0];
  };

  // Function to parse medication string into name, dosage, frequency
  const parseMedication = (medicationString: string) => {
    const regex = /(.+?)\s+(\d+(?:\.\d+)?(?:mg|mcg|g|mL|%)?(?:\/\d+(?:\.\d+)?(?:mg|mcg|g|mL|%)?)?)(?:\s+(.+))?$/;
    const match = medicationString.match(regex);
    
    if (match) {
      return {
        name: match[1].trim(),
        dosage: match[2].trim(),
        frequency: match[3] ? match[3].trim() : "daily"
      };
    }
    
    // Fallback if regex doesn't match
    const parts = medicationString.split(' ');
    return {
      name: parts[0],
      dosage: parts.length > 1 ? parts[1] : "",
      frequency: parts.length > 2 ? parts.slice(2).join(' ') : "daily"
    };
  };

  // Compile list of possible medications based on conditions
  const possibleMedications = [];
  
  // Add condition-specific medications
  for (const condition of conditions || []) {
    if (medicationsByCondition[condition.name]) {
      for (const med of medicationsByCondition[condition.name]) {
        possibleMedications.push({
          medicationString: med,
          conditionName: condition.name,
          onsetDate: condition.onset_date
        });
      }
    }
  }
  
  // Add some common medications
  for (const med of commonMedications) {
    possibleMedications.push({
      medicationString: med,
      conditionName: "Health Maintenance",
      onsetDate: null
    });
  }

  // Shuffle the array
  for (let i = possibleMedications.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [possibleMedications[i], possibleMedications[j]] = [possibleMedications[j], possibleMedications[i]];
  }

  // Generate medications up to the requested count
  const generatedCount = Math.min(count, possibleMedications.length);
  for (let i = 0; i < generatedCount; i++) {
    const medication = possibleMedications[i];
    const parsed = parseMedication(medication.medicationString);
    
    const startDate = generateStartDate(medication.onsetDate);
    const endDate = generateEndDate(startDate);
    
    const { error } = await supabase
      .from("medications")
      .insert({
        patient_id: patient.id,
        name: parsed.name,
        dosage: parsed.dosage,
        frequency: parsed.frequency,
        start_date: startDate,
        end_date: endDate,
        active: endDate === null
      });

    if (error) console.error(`Error creating medication: ${error.message}`);
  }
}

/**
 * Generate lab results for a patient
 */
async function generateLabs(supabase: any, patient: PatientRecord, count: number, dataSource: string) {
  const commonLabs = [
    {
      name: "Complete Blood Count",
      tests: [
        { test: "WBC", result: () => (Math.random() * 5 + 4).toFixed(1), range: "4.5-11.0 10^3/uL" },
        { test: "Hemoglobin", result: () => (Math.random() * 3 + 12).toFixed(1), range: "12.0-16.0 g/dL" },
        { test: "Hematocrit", result: () => (Math.random() * 9 + 35).toFixed(1), range: "36.0-46.0 %" },
        { test: "Platelets", result: () => Math.floor(Math.random() * 150 + 150), range: "150-450 10^3/uL" }
      ]
    },
    {
      name: "Basic Metabolic Panel",
      tests: [
        { test: "Sodium", result: () => Math.floor(Math.random() * 10 + 135), range: "135-145 mmol/L" },
        { test: "Potassium", result: () => (Math.random() * 1.5 + 3.5).toFixed(1), range: "3.5-5.0 mmol/L" },
        { test: "Chloride", result: () => Math.floor(Math.random() * 10 + 97), range: "97-107 mmol/L" },
        { test: "CO2", result: () => Math.floor(Math.random() * 6 + 22), range: "22-30 mmol/L" },
        { test: "BUN", result: () => Math.floor(Math.random() * 15 + 7), range: "7-20 mg/dL" },
        { test: "Creatinine", result: () => (Math.random() * 0.8 + 0.6).toFixed(2), range: "0.6-1.2 mg/dL" },
        { test: "Glucose", result: () => Math.floor(Math.random() * 40 + 70), range: "70-100 mg/dL" }
      ]
    },
    {
      name: "Lipid Panel",
      tests: [
        { test: "Total Cholesterol", result: () => Math.floor(Math.random() * 100 + 130), range: "<200 mg/dL" },
        { test: "Triglycerides", result: () => Math.floor(Math.random() * 100 + 50), range: "<150 mg/dL" },
        { test: "HDL Cholesterol", result: () => Math.floor(Math.random() * 30 + 40), range: ">40 mg/dL" },
        { test: "LDL Cholesterol", result: () => Math.floor(Math.random() * 50 + 70), range: "<100 mg/dL" }
      ]
    },
    {
      name: "Liver Function Tests",
      tests: [
        { test: "AST", result: () => Math.floor(Math.random() * 20 + 10), range: "8-33 U/L" },
        { test: "ALT", result: () => Math.floor(Math.random() * 30 + 7), range: "7-40 U/L" },
        { test: "Alkaline Phosphatase", result: () => Math.floor(Math.random() * 60 + 40), range: "40-150 U/L" },
        { test: "Total Bilirubin", result: () => (Math.random() * 0.8 + 0.1).toFixed(1), range: "0.1-1.2 mg/dL" }
      ]
    },
    {
      name: "Thyroid Panel",
      tests: [
        { test: "TSH", result: () => (Math.random() * 3 + 0.5).toFixed(2), range: "0.4-4.0 mIU/L" },
        { test: "Free T4", result: () => (Math.random() * 0.8 + 0.8).toFixed(2), range: "0.8-1.8 ng/dL" },
        { test: "Free T3", result: () => (Math.random() * 1 + 2.3).toFixed(1), range: "2.3-4.2 pg/mL" }
      ]
    },
    {
      name: "Hemoglobin A1C",
      tests: [
        { test: "HbA1c", result: () => (Math.random() * 2 + 4.5).toFixed(1), range: "4.0-5.6 %" }
      ]
    },
    {
      name: "Vitamin D",
      tests: [
        { test: "25-OH Vitamin D", result: () => Math.floor(Math.random() * 40 + 20), range: "30-100 ng/mL" }
      ]
    },
    {
      name: "Urinalysis",
      tests: [
        { test: "Specific Gravity", result: () => (Math.random() * 0.020 + 1.005).toFixed(3), range: "1.005-1.030" },
        { test: "pH", result: () => (Math.random() * 3 + 4.5).toFixed(1), range: "4.5-8.0" },
        { test: "Protein", result: () => "Negative", range: "Negative" },
        { test: "Glucose", result: () => "Negative", range: "Negative" },
        { test: "Ketones", result: () => "Negative", range: "Negative" },
        { test: "Blood", result: () => "Negative", range: "Negative" }
      ]
    }
  ];

  // Function to generate a random date within the past 5 years
  const generateTestDate = () => {
    const now = new Date();
    const daysAgo = Math.floor(Math.random() * 365 * 5); // 0-5 years
    const testDate = new Date(now);
    testDate.setDate(now.getDate() - daysAgo);
    return testDate.toISOString().split('T')[0];
  };

  // Generate lab tests
  const generatedCount = Math.min(count, commonLabs.length * 3); // Allow multiple instances of common tests
  
  for (let i = 0; i < generatedCount; i++) {
    // Select a random lab panel
    const labPanel = commonLabs[Math.floor(Math.random() * commonLabs.length)];
    
    // Generate a test date
    const testDate = generateTestDate();
    
    // Generate each test in the panel
    for (const test of labPanel.tests) {
      const { error } = await supabase
        .from("labs")
        .insert({
          patient_id: patient.id,
          test_name: `${labPanel.name} - ${test.test}`,
          result: test.result(),
          reference_range: test.range,
          test_date: testDate
        });

      if (error) console.error(`Error creating lab: ${error.message}`);
    }
  }
}

/**
 * Generate imaging studies for a patient
 */
async function generateImaging(supabase: any, patient: PatientRecord, count: number, dataSource: string) {
  const imagingStudies = [
    {
      type: "Chest X-Ray",
      descriptions: [
        "No acute cardiopulmonary process. Heart size and pulmonary vascularity appear within normal limits. No focal consolidation, pneumothorax, or pleural effusion.",
        "Clear lungs bilaterally. No focal consolidation, pneumothorax, or pleural effusion. Heart size and pulmonary vascularity within normal limits.",
        "Borderline cardiomegaly. No focal consolidation, pneumothorax, or pleural effusion. Pulmonary vascularity appears normal."
      ]
    },
    {
      type: "Abdominal X-Ray",
      descriptions: [
        "Normal bowel gas pattern. No evidence of obstruction or free air. No abnormal calcifications.",
        "Moderate amount of stool throughout the colon. No evidence of bowel obstruction or free air.",
        "Nonspecific gas pattern. No definite evidence of obstruction or free air. Mild degenerative changes of the lumbar spine."
      ]
    },
    {
      type: "CT Head",
      descriptions: [
        "No acute intracranial hemorrhage, mass effect, or midline shift. No evidence of acute infarction. Ventricles and sulci are normal in size and configuration.",
        "No evidence of acute intracranial hemorrhage, mass effect, or infarction. Age-appropriate involutional changes. Paranasal sinuses and mastoid air cells are clear.",
        "No acute intracranial hemorrhage or mass effect. Mild periventricular white matter hypodensity, likely representing chronic small vessel ischemic changes."
      ]
    },
    {
      type: "CT Chest",
      descriptions: [
        "Clear lungs bilaterally with no focal consolidation, pneumothorax, or pleural effusion. No enlargement of hilar or mediastinal lymph nodes. No pulmonary nodules.",
        "No pulmonary nodules, masses, or areas of consolidation. No pleural effusion or pneumothorax. Mediastinal and hilar structures appear normal.",
        "Small calcified granuloma in the right upper lobe, measuring 4mm, unchanged from prior. No other pulmonary nodules or masses. No pleural effusion or pneumothorax."
      ]
    },
    {
      type: "CT Abdomen/Pelvis",
      descriptions: [
        "Liver, spleen, pancreas, adrenal glands, and kidneys appear normal. No free fluid or free air. No concerning lymphadenopathy. Visualized bowel appears normal.",
        "Mild hepatic steatosis. No intra or extrahepatic biliary ductal dilatation. Gallbladder, pancreas, spleen, adrenals, and kidneys appear normal. No free fluid or lymphadenopathy.",
        "Small, non-obstructing bilateral renal stones, largest measuring 3mm in the left lower pole. No hydronephrosis. Liver, spleen, pancreas, and adrenal glands appear normal."
      ]
    },
    {
      type: "MRI Brain",
      descriptions: [
        "No acute infarction, intracranial hemorrhage, or mass lesion. No abnormal enhancement. Ventricles and sulci are normal in size and configuration.",
        "Scattered nonspecific foci of T2/FLAIR hyperintensity in the cerebral white matter, nonspecific but may reflect chronic microvascular ischemic changes. No acute infarction or mass lesion.",
        "No evidence of acute infarction, mass, or hemorrhage. Age-appropriate volume loss. Mild chronic small vessel ischemic changes in the periventricular white matter."
      ]
    },
    {
      type: "MRI Lumbar Spine",
      descriptions: [
        "Mild degenerative disc disease at L4-L5 and L5-S1 with mild disc bulges. No significant central canal stenosis or neural foraminal narrowing.",
        "Moderate disc degeneration and left paracentral disc protrusion at L5-S1 causing mild left lateral recess stenosis with potential impingement of the descending left S1 nerve root.",
        "Multilevel degenerative disc disease, most pronounced at L4-L5 and L5-S1. Moderate central canal stenosis at L4-L5 due to disc bulge and facet hypertrophy."
      ]
    },
    {
      type: "Ultrasound Abdomen",
      descriptions: [
        "Liver normal in size and echogenicity. No focal lesions. Gallbladder, bile ducts, pancreas, kidneys, and spleen appear normal.",
        "Mild hepatic steatosis. Normal-appearing gallbladder with no stones or wall thickening. No intra or extrahepatic biliary ductal dilatation. Kidneys and spleen appear normal.",
        "Multiple small gallstones noted without gallbladder wall thickening or pericholecystic fluid. No intra or extrahepatic biliary ductal dilatation. Liver, pancreas, kidneys, and spleen appear normal."
      ]
    },
    {
      type: "DEXA Scan",
      descriptions: [
        "Bone mineral density within normal limits at the lumbar spine and femoral neck. T-scores: L1-L4: -0.8, Femoral neck: -0.5.",
        "Bone mineral density consistent with osteopenia at the lumbar spine and femoral neck. T-scores: L1-L4: -1.8, Femoral neck: -2.0.",
        "Bone mineral density consistent with osteoporosis at the lumbar spine and osteopenia at the femoral neck. T-scores: L1-L4: -2.7, Femoral neck: -1.9."
      ]
    },
    {
      type: "Mammogram",
      descriptions: [
        "Bilateral breast tissue is heterogeneously dense, which may obscure small masses. No suspicious masses, architectural distortion, or concerning calcifications. BI-RADS 1: Negative.",
        "Scattered fibroglandular densities. No suspicious masses, architectural distortion, or concerning calcifications. BI-RADS 2: Benign findings.",
        "Heterogeneously dense breast tissue. New small cluster of punctate calcifications in the right upper outer quadrant. Recommend 6-month follow-up magnification views. BI-RADS 3: Probably benign."
      ]
    }
  };

  // Function to generate a random date within the past 5 years
  const generateImagingDate = () => {
    const now = new Date();
    const daysAgo = Math.floor(Math.random() * 365 * 5); // 0-5 years
    const imagingDate = new Date(now);
    imagingDate.setDate(now.getDate() - daysAgo);
    return imagingDate.toISOString().split('T')[0];
  };

  // Shuffle the array
  for (let i = imagingStudies.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [imagingStudies[i], imagingStudies[j]] = [imagingStudies[j], imagingStudies[i]];
  }

  // Generate imaging studies
  const generatedCount = Math.min(count, imagingStudies.length);
  
  for (let i = 0; i < generatedCount; i++) {
    const imaging = imagingStudies[i];
    const description = imaging.descriptions[Math.floor(Math.random() * imaging.descriptions.length)];
    const performedDate = generateImagingDate();
    
    const { error } = await supabase
      .from("imaging")
      .insert({
        patient_id: patient.id,
        type: imaging.type,
        description: description,
        performed_date: performedDate,
        image_url: null // No actual image, just the report
      });

    if (error) console.error(`Error creating imaging: ${error.message}`);
  }
}

/**
 * Generate clinical notes for a patient
 */
async function generateNotes(supabase: any, patient: PatientRecord, count: number, dataSource: string) {
  // First, fetch patient's conditions and medications to reference in notes
  const { data: conditions, error: conditionsError } = await supabase
    .from("conditions")
    .select("*")
    .eq("patient_id", patient.id);

  const { data: medications, error: medicationsError } = await supabase
    .from("medications")
    .select("*")
    .eq("patient_id", patient.id);

  if (conditionsError) console.error(`Error fetching conditions: ${conditionsError.message}`);
  if (medicationsError) console.error(`Error fetching medications: ${medicationsError.message}`);

  // Note templates by type
  const noteTypes = ["SOAP Note", "H&P", "Progress Note", "Discharge Summary", "Consultation"];
  
  // Weighted distribution of note types
  const noteTypeWeights = {
    "SOAP Note": 0.35, // Most common
    "Progress Note": 0.35,
    "H&P": 0.15,
    "Consultation": 0.1,
    "Discharge Summary": 0.05 // Least common
  };
  
  // Function to select weighted random note type
  const selectNoteType = () => {
    const rand = Math.random();
    let cumulativeWeight = 0;
    
    for (const [type, weight] of Object.entries(noteTypeWeights)) {
      cumulativeWeight += weight;
      if (rand <= cumulativeWeight) return type;
    }
    
    return noteTypes[0]; // Fallback
  };

  // Generate longitudinal history of visits spanning several years
  // Start from earliest condition onset date or 5 years ago, whichever is earlier
  let earliestDate: Date;
  
  if (conditions && conditions.length > 0) {
    const onsetDates = conditions
      .map(c => new Date(c.onset_date))
      .filter(d => !isNaN(d.getTime()));
    
    if (onsetDates.length > 0) {
      earliestDate = new Date(Math.min(...onsetDates.map(d => d.getTime())));
    } else {
      // Default to 5 years ago
      earliestDate = new Date();
      earliestDate.setFullYear(earliestDate.getFullYear() - 5);
    }
  } else {
    // Default to 5 years ago
    earliestDate = new Date();
    earliestDate.setFullYear(earliestDate.getFullYear() - 5);
  }
  
  // Add some randomness to the earliest date - maybe patient wasn't seen right when condition started
  const randomOffsetDays = Math.floor(Math.random() * 90); // 0-90 days
  earliestDate.setDate(earliestDate.getDate() + randomOffsetDays);
  
  // Current date for end of timeline
  const currentDate = new Date();
  
  // Total time range in days
  const totalTimeRangeInDays = Math.floor((currentDate.getTime() - earliestDate.getTime()) / (1000 * 60 * 60 * 24));
  
  // Calculate visit frequency - default to 3-4 visits per year, with randomization
  // This is a simplified approach; real visit patterns would be more complex and condition-dependent
  const visitsPerYear = 3 + Math.random();
  
  // Total expected visits over the time period
  const expectedTotalVisits = Math.ceil((totalTimeRangeInDays / 365) * visitsPerYear);
  
  // Adjust note count to be realistic
  const adjustedNoteCount = Math.min(count, Math.max(10, Math.min(250, expectedTotalVisits)));
  
  // Create array of possible visit dates distributed over the time range
  const visitDates = [];
  for (let i = 0; i < adjustedNoteCount; i++) {
    const dayOffset = Math.floor((totalTimeRangeInDays / adjustedNoteCount) * i) +
                     Math.floor(Math.random() * (totalTimeRangeInDays / adjustedNoteCount * 0.5));
    const visitDate = new Date(earliestDate);
    visitDate.setDate(earliestDate.getDate() + dayOffset);
    visitDates.push(visitDate);
  }
  
  // Sort visit dates in chronological order
  visitDates.sort((a, b) => a.getTime() - b.getTime());

  // Function to generate realistic note content based on patient info
  const generateNoteContent = (noteType: string, date: Date) => {
    const patientName = `${patient.first_name} ${patient.last_name}`;
    const patientDOB = new Date(patient.date_of_birth);
    const ageDuringVisit = Math.floor((date.getTime() - patientDOB.getTime()) / (365.25 * 24 * 60 * 60 * 1000));
    const gender = patient.gender === "M" ? "male" : "female";
    const pronouns = gender === "male" ? { subj: "he", obj: "him", poss: "his" } : { subj: "she", obj: "her", poss: "her" };
    
    // Filter conditions and medications active as of this note date
    const activeConditions = conditions?.filter(c => new Date(c.onset_date) <= date) || [];
    const activeMeds = medications?.filter(m => 
      new Date(m.start_date) <= date && 
      (!m.end_date || new Date(m.end_date) > date)
    ) || [];
    
    // Basic note templates based on type
    switch (noteType) {
      case "SOAP Note":
        return `SOAP NOTE\nDATE OF SERVICE: ${date.toISOString().split('T')[0]}\nPATIENT: ${patientName}, ${ageDuringVisit}yo ${gender}\nMRN: ${patient.mrn}\n\nSUBJECTIVE:\nPatient presents for follow-up of ${activeConditions.length > 0 ? activeConditions.map(c => c.name).join(", ") : "routine care"}. ${pronouns.subj.toUpperCase()} reports feeling ${Math.random() > 0.7 ? "well overall" : "some ongoing symptoms"}. ${activeConditions.length > 0 ? `${pronouns.subj.toUpperCase()} has been managing ${pronouns.poss} ${activeConditions[0].name} with ${activeMeds.length > 0 ? activeMeds[0].name : "lifestyle modifications"}.` : ""}\n\nOBJECTIVE:\nVital Signs: BP ${Math.floor(Math.random() * 40 + 110)}/${Math.floor(Math.random() * 20 + 70)}, HR ${Math.floor(Math.random() * 30 + 60)}, RR ${Math.floor(Math.random() * 8 + 12)}, Temp ${(Math.random() * 1.5 + 97).toFixed(1)}°F, SpO2 ${Math.floor(Math.random() * 4 + 96)}%\nGeneral: Alert and oriented, ${Math.random() > 0.5 ? "no acute distress" : "mild discomfort"}\n\nASSESSMENT:\n${activeConditions.map((c, i) => `${i+1}. ${c.name}, ${c.status}`).join('\n')}\n\nPLAN:\n${activeConditions.map((c, i) => {
          const relatedMeds = activeMeds.filter(m => m.name.toLowerCase().includes(c.name.toLowerCase().substring(0, 4)) || Math.random() > 0.7);
          return `${i+1}. ${c.name}: ${relatedMeds.length > 0 ? `Continue ${relatedMeds.map(m => m.name).join(", ")}` : "Monitor symptoms"}. Follow up in ${Math.floor(Math.random() * 5 + 1)} months.`;
        }).join('\n')}`;
      
      case "H&P":
        return `HISTORY & PHYSICAL\nDATE: ${date.toISOString().split('T')[0]}\nPATIENT: ${patientName}, ${ageDuringVisit}yo ${gender}\nMRN: ${patient.mrn}\n\nCHIEF COMPLAINT:\n${activeConditions.length > 0 ? `"${activeConditions[0].name} follow-up"` : `"${Math.random() > 0.5 ? "Annual physical" : "Routine check-up"}"`}\n\nHISTORY OF PRESENT ILLNESS:\nPatient is a ${ageDuringVisit}-year-old ${gender} with a history of ${activeConditions.map(c => c.name).join(", ") || "no significant medical problems"} who presents for ${activeConditions.length > 0 ? `follow-up of ${activeConditions[0].name}` : "annual physical examination"}.\n\nPAST MEDICAL HISTORY:\n${activeConditions.map(c => `- ${c.name}, diagnosed ${new Date(c.onset_date).getFullYear()}`).join('\n') || "No significant past medical history"}\n\nMEDICATIONS:\n${activeMeds.map(m => `- ${m.name} ${m.dosage} ${m.frequency}`).join('\n') || "No active medications"}\n\nPHYSICAL EXAMINATION:\nVital Signs: BP ${Math.floor(Math.random() * 40 + 110)}/${Math.floor(Math.random() * 20 + 70)}, HR ${Math.floor(Math.random() * 30 + 60)}, RR ${Math.floor(Math.random() * 8 + 12)}, Temp ${(Math.random() * 1.5 + 97).toFixed(1)}°F\nGeneral: ${Math.random() > 0.7 ? "Well-appearing, in no acute distress" : "Alert, oriented, mild distress"}\nHEENT: Normocephalic, atraumatic, pupils equal, round, and reactive to light\n\nASSESSMENT & PLAN:\n${activeConditions.map((c, i) => `${i+1}. ${c.name}: ${c.status === "active" ? "Currently active, " : "Resolved, "}${activeMeds.some(m => m.name.toLowerCase().includes(c.name.toLowerCase().substring(0, 4))) ? `continue current regimen of ${activeMeds.filter(m => m.name.toLowerCase().includes(c.name.toLowerCase().substring(0, 4))).map(m => m.name).join(", ")}` : "monitor symptoms"}`).join('\n')}`;
      
      case "Progress Note":
        return `PROGRESS NOTE\nDATE OF SERVICE: ${date.toISOString().split('T')[0]}\nPATIENT: ${patientName}\nMRN: ${patient.mrn}\nDOB: ${patientDOB.toISOString().split('T')[0]}\nATTENDING: Dr. ${["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez"][Math.floor(Math.random() * 10)]}\n\nSUBJECTIVE:\nPatient reports ${Math.random() > 0.5 ? "improvement in symptoms" : "ongoing symptoms"} since last visit. ${pronouns.subj.toUpperCase()} rates ${pronouns.poss} pain as ${Math.floor(Math.random() * 5 + 2)}/10. ${pronouns.subj.toUpperCase()} ${Math.random() > 0.5 ? "has been taking medications as prescribed" : "admits to occasionally missing doses"}.\n\nOBJECTIVE:\nVital Signs: ${Math.random() > 0.9 ? "Unstable" : "Stable"}, BP ${Math.floor(Math.random() * 40 + 110)}/${Math.floor(Math.random() * 20 + 70)}, HR ${Math.floor(Math.random() * 30 + 60)}, SpO2 ${Math.floor(Math.random() * 4 + 96)}% on room air\n\nASSESSMENT/PLAN:\n${activeConditions.map((c, i) => `${i+1}. ${c.name}, ${c.status}: ${Math.random() > 0.6 ? "Stable" : Math.random() > 0.5 ? "Improving" : "Worsening"}. ${activeMeds.some(m => m.name.toLowerCase().includes(c.name.toLowerCase().substring(0, 4))) ? "Continue current medications" : "Consider starting medication therapy"}. Follow up in ${Math.floor(Math.random() * 5 + 1)} months.`).join('\n')}`;
      
      case "Discharge Summary":
        return `DISCHARGE SUMMARY\nPATIENT: ${patientName}\nMRN: ${patient.mrn}\nDOB: ${patientDOB.toISOString().split('T')[0]}\nADMIT DATE: ${new Date(date.getTime() - Math.random() * 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]}\nDISCHARGE DATE: ${date.toISOString().split('T')[0]}\nATTENDING PHYSICIAN: Dr. ${["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez"][Math.floor(Math.random() * 10)]}\n\nADMISSION DIAGNOSIS:\n${activeConditions.length > 0 ? activeConditions[0].name : "Evaluation of symptoms"}\n\nDISCHARGE DIAGNOSIS:\n${activeConditions.map(c => c.name).join("\n")}\n\nBRIEF HISTORY:\n${patientName} is a ${ageDuringVisit}-year-old ${gender} with a history of ${activeConditions.map(c => c.name).join(", ") || "no significant medical history"} who presented with ${activeConditions.length > 0 ? `symptoms related to ${activeConditions[0].name}` : "nonspecific symptoms requiring evaluation"}.\n\nHOSPITAL COURSE:\nThe patient was admitted for ${activeConditions.length > 0 ? `management of ${activeConditions[0].name}` : "diagnostic evaluation"}. During the hospital stay, ${pronouns.subj} received ${activeMeds.length > 0 ? activeMeds.map(m => m.name).join(", ") : "supportive care"}. ${pronouns.subj.toUpperCase()} ${Math.random() > 0.7 ? "improved clinically" : "stabilized"} and is now ready for discharge.\n\nDISCHARGE MEDICATIONS:\n${activeMeds.map(m => `- ${m.name} ${m.dosage} ${m.frequency}`).join('\n') || "No medications prescribed at discharge"}\n\nFOLLOW-UP:\n1. Primary Care: ${Math.floor(Math.random() * 2 + 1)} week(s)\n2. ${activeConditions.length > 0 ? `${activeConditions[0].name} follow-up: ${Math.floor(Math.random() * 4 + 2)} weeks` : "No specialty follow-up required"}`;
      
      case "Consultation":
        return `CONSULTATION NOTE\nDATE: ${date.toISOString().split('T')[0]}\nPATIENT: ${patientName}, ${ageDuringVisit}yo ${gender}\nMRN: ${patient.mrn}\nCONSULTING SERVICE: ${["Cardiology", "Pulmonology", "Gastroenterology", "Neurology", "Endocrinology", "Rheumatology", "Nephrology", "Hematology", "Infectious Disease", "Psychiatry"][Math.floor(Math.random() * 10)]}\n\nREASON FOR CONSULTATION:\nEvaluation of ${activeConditions.length > 0 ? activeConditions[0].name : "symptoms"} and management recommendations.\n\nHISTORY OF PRESENT ILLNESS:\n${patientName} is a ${ageDuringVisit}-year-old ${gender} with ${activeConditions.map(c => c.name).join(", ") || "no significant past medical history"} who is referred for evaluation of ${activeConditions.length > 0 ? activeConditions[0].name : "symptoms"}.\n\nPAST MEDICAL HISTORY:\n${activeConditions.map(c => `- ${c.name}`).join('\n') || "No significant past medical history"}\n\nMEDICATIONS:\n${activeMeds.map(m => `- ${m.name} ${m.dosage} ${m.frequency}`).join('\n') || "No current medications"}\n\nASSESSMENT AND PLAN:\n${activeConditions.map((c, i) => `${i+1}. ${c.name}: ${Math.random() > 0.6 ? "Recommend continuing current management" : "Recommend adjusting treatment"}. ${activeMeds.some(m => m.name.toLowerCase().includes(c.name.toLowerCase().substring(0, 4))) ? `Continue ${activeMeds.filter(m => m.name.toLowerCase().includes(c.name.toLowerCase().substring(0, 4))).map(m => m.name).join(", ")}` : "Consider initiating medication therapy"}. Follow up in ${Math.floor(Math.random() * 3 + 1)} months.`).join('\n')}\n\nThank you for this consultation. Please contact me with any questions or concerns.`;
      
      default:
        return "Clinical note content";
    }
  };
  
  // Generate notes for each visit date
  for (let i = 0; i < visitDates.length && i < adjustedNoteCount; i++) {
    const visitDate = visitDates[i];
    const noteType = selectNoteType();
    const formattedDate = visitDate.toISOString().split('T')[0];
    
    const { error } = await supabase
      .from("medical_notes")
      .insert({
        patient_id: patient.id,
        type: noteType,
        title: `${noteType} - ${formattedDate}`,
        content: generateNoteContent(noteType, visitDate),
        created_at: visitDate.toISOString(),
        updated_at: visitDate.toISOString()
      });

    if (error) console.error(`Error creating note: ${error.message}`);
  }
}

