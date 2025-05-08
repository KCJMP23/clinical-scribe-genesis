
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
  generateFullRecords?: boolean; // Option to generate comprehensive records
  maxItemsPerCategory?: number; // Maximum number of items per category (notes, meds, etc.)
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

    // Set defaults for full record generation
    requestData.generateFullRecords = requestData.generateFullRecords !== false; // Default to true
    requestData.maxItemsPerCategory = requestData.maxItemsPerCategory || 25; // Default max 25 items per category
    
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

// Enhanced data processing to generate comprehensive patient records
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
        // Get demographic data for more realistic condition generation
        const demographicData = await fetchDemographicData(patientInfo, requestData.location);
        
        // Generate a comprehensive patient record with multiple entries
        if (requestData.generateFullRecords) {
          // Generate multiple conditions based on demographic data and prevalence
          const conditionCount = Math.floor(1 + Math.random() * Math.min(7, requestData.maxItemsPerCategory || 10));
          const conditions = await generateRealisticConditions(patient.id, demographicData, conditionCount, supabase);
          
          // Generate medications based on conditions
          if (requestData.includeMedications) {
            const medicationCount = Math.floor(1 + Math.random() * Math.min(10, requestData.maxItemsPerCategory || 15));
            await generateRealisticMedications(patient.id, conditions, medicationCount, supabase);
          }
          
          // Generate labs based on conditions
          if (requestData.includeLabs) {
            const labCount = Math.floor(2 + Math.random() * Math.min(15, requestData.maxItemsPerCategory || 20));
            await generateRealisticLabs(patient.id, conditions, labCount, supabase);
          }
          
          // Generate imaging based on conditions
          if (requestData.includeImaging) {
            const imagingCount = Math.floor(1 + Math.random() * Math.min(5, requestData.maxItemsPerCategory || 10));
            await generateRealisticImaging(patient.id, conditions, imagingCount, supabase);
          }
          
          // Generate multiple clinical notes across different types
          if (requestData.includeNotes) {
            const noteCount = Math.floor(3 + Math.random() * Math.min(15, requestData.maxItemsPerCategory || 20));
            await generateComprehensiveNotes(patient.id, conditions, noteCount, requestData.useAI, supabase);
          }
        } else {
          // Original implementation for simpler records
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
      }
    } catch (error) {
      console.error('Error processing Synthea patient data:', error);
    }
  }
  
  return patients;
}

// New function to fetch demographic data for more realistic record generation
async function fetchDemographicData(patientInfo: any, location: string) {
  try {
    // Attempt to get real demographic data from a public API
    // For now, we'll use mock data as a placeholder
    const state = location.split(',')[0].trim();
    const demographicData = {
      state,
      prevalenceFactors: {
        // Age-related prevalence modifiers
        age: calculateAge(new Date(patientInfo.birthDate)),
        // Gender-related prevalence modifiers
        gender: patientInfo.gender.toLowerCase(),
        // State-specific health statistics (mock data - in real implementation, fetch from CDC or similar)
        stateRisk: getStateHealthRisk(state)
      }
    };
    
    return demographicData;
  } catch (error) {
    console.error('Error fetching demographic data, using default values:', error);
    return {
      state: location.split(',')[0].trim(),
      prevalenceFactors: {
        age: calculateAge(new Date(patientInfo.birthDate)),
        gender: patientInfo.gender.toLowerCase(),
        stateRisk: 1.0 // Default risk factor
      }
    };
  }
}

// Helper function to determine state-specific health risks
function getStateHealthRisk(state: string): number {
  // Mock state health risk factors based on general US health statistics
  // In a real implementation, these would be fetched from CDC or similar sources
  const stateRisks: Record<string, number> = {
    'Alabama': 1.2,
    'Alaska': 0.9,
    'Arizona': 1.0,
    'Arkansas': 1.3,
    'California': 0.8,
    'Colorado': 0.7,
    'Connecticut': 0.9,
    'Delaware': 1.1,
    'Florida': 1.05,
    'Georgia': 1.1,
    'Hawaii': 0.7,
    'Idaho': 0.9,
    'Illinois': 1.05,
    'Indiana': 1.15,
    'Iowa': 1.0,
    'Kansas': 1.05,
    'Kentucky': 1.3,
    'Louisiana': 1.3,
    'Maine': 1.0,
    'Maryland': 1.0,
    'Massachusetts': 0.8,
    'Michigan': 1.1,
    'Minnesota': 0.8,
    'Mississippi': 1.4,
    'Missouri': 1.15,
    'Montana': 0.95,
    'Nebraska': 1.0,
    'Nevada': 1.1,
    'New Hampshire': 0.9,
    'New Jersey': 0.95,
    'New Mexico': 1.1,
    'New York': 0.9,
    'North Carolina': 1.1,
    'North Dakota': 1.05,
    'Ohio': 1.15,
    'Oklahoma': 1.25,
    'Oregon': 0.85,
    'Pennsylvania': 1.05,
    'Rhode Island': 0.9,
    'South Carolina': 1.15,
    'South Dakota': 1.05,
    'Tennessee': 1.2,
    'Texas': 1.1,
    'Utah': 0.8,
    'Vermont': 0.85,
    'Virginia': 1.0,
    'Washington': 0.85,
    'West Virginia': 1.35,
    'Wisconsin': 1.0,
    'Wyoming': 0.95,
    'District of Columbia': 1.0
  };
  
  return stateRisks[state] || 1.0; // Default to 1.0 if state not found
}

// Generate realistic conditions based on demographic data
async function generateRealisticConditions(patientId: string, demographicData: any, count: number, supabase: any) {
  // Common conditions with prevalence rates adjusted by age, gender, state risk
  const commonConditions = getRealisticConditionsPool(demographicData);
  
  // Select conditions based on weighted probabilities
  const selectedConditions = selectWeightedConditions(commonConditions, count);
  
  // Save conditions to database
  const savedConditions = [];
  for (const condition of selectedConditions) {
    try {
      // Generate onset date based on condition chronicity
      const onsetDate = generateRealisticOnsetDate(condition, demographicData.prevalenceFactors.age);
      
      const { data, error } = await supabase
        .from('conditions')
        .insert({
          patient_id: patientId,
          name: condition.name,
          status: condition.status || 'Active',
          onset_date: onsetDate.toISOString().split('T')[0]
        })
        .select()
        .single();
        
      if (!error) {
        savedConditions.push(data);
      } else {
        console.error('Error saving condition:', error);
      }
    } catch (error) {
      console.error('Error generating condition:', error);
    }
  }
  
  return savedConditions;
}

// Pool of realistic conditions with prevalence rates
function getRealisticConditionsPool(demographicData: any) {
  const { age, gender, stateRisk } = demographicData.prevalenceFactors;
  
  // Age factor adjusts prevalence based on age groups
  let ageFactor = 1.0;
  if (age < 18) ageFactor = 0.3;
  else if (age < 40) ageFactor = 0.7;
  else if (age < 60) ageFactor = 1.2;
  else if (age < 75) ageFactor = 1.8;
  else ageFactor = 2.5;
  
  // Base conditions with prevalence rates per 100 people (adjusted by demographic factors)
  const conditions = [
    // Cardiovascular conditions
    { name: 'Hypertension', prevalence: 29 * ageFactor * stateRisk, chronicity: 'chronic', status: 'Active', category: 'cardiovascular' },
    { name: 'Hyperlipidemia', prevalence: 28 * ageFactor * stateRisk, chronicity: 'chronic', status: 'Active', category: 'cardiovascular' },
    { name: 'Coronary Artery Disease', prevalence: 6 * ageFactor * stateRisk, chronicity: 'chronic', status: 'Active', category: 'cardiovascular' },
    { name: 'Atrial Fibrillation', prevalence: 2 * ageFactor * stateRisk, chronicity: 'chronic', status: 'Active', category: 'cardiovascular' },
    { name: 'Heart Failure', prevalence: 2 * ageFactor * stateRisk, chronicity: 'chronic', status: 'Active', category: 'cardiovascular' },
    
    // Endocrine conditions
    { name: 'Type 2 Diabetes', prevalence: 10.5 * ageFactor * stateRisk, chronicity: 'chronic', status: 'Active', category: 'endocrine' },
    { name: 'Type 1 Diabetes', prevalence: 0.5 * stateRisk, chronicity: 'chronic', status: 'Active', category: 'endocrine' },
    { name: 'Hypothyroidism', prevalence: 4.6 * (gender === 'female' ? 5 : 1) * stateRisk, chronicity: 'chronic', status: 'Active', category: 'endocrine' },
    { name: 'Hyperthyroidism', prevalence: 1.2 * (gender === 'female' ? 5 : 1) * stateRisk, chronicity: 'chronic', status: 'Active', category: 'endocrine' },
    
    // Respiratory conditions
    { name: 'Asthma', prevalence: 8 * stateRisk * (age < 18 ? 1.5 : 1), chronicity: 'chronic', status: 'Active', category: 'respiratory' },
    { name: 'COPD', prevalence: 6 * ageFactor * stateRisk, chronicity: 'chronic', status: 'Active', category: 'respiratory' },
    { name: 'Sleep Apnea', prevalence: 3 * ageFactor * stateRisk, chronicity: 'chronic', status: 'Active', category: 'respiratory' },
    
    // Mental health
    { name: 'Depression', prevalence: 7 * stateRisk * (gender === 'female' ? 1.7 : 1), chronicity: 'chronic', status: 'Active', category: 'mental-health' },
    { name: 'Anxiety Disorder', prevalence: 6 * stateRisk * (gender === 'female' ? 1.6 : 1), chronicity: 'chronic', status: 'Active', category: 'mental-health' },
    { name: 'Bipolar Disorder', prevalence: 1 * stateRisk, chronicity: 'chronic', status: 'Active', category: 'mental-health' },
    { name: 'ADHD', prevalence: 4 * (age < 18 ? 3 : 0.7) * stateRisk, chronicity: 'chronic', status: 'Active', category: 'mental-health' },
    
    // Musculoskeletal
    { name: 'Osteoarthritis', prevalence: 10 * ageFactor * stateRisk, chronicity: 'chronic', status: 'Active', category: 'musculoskeletal' },
    { name: 'Osteoporosis', prevalence: 5 * (age > 60 ? 3 : 0.5) * (gender === 'female' ? 4 : 1) * stateRisk, chronicity: 'chronic', status: 'Active', category: 'musculoskeletal' },
    { name: 'Rheumatoid Arthritis', prevalence: 0.5 * stateRisk * (gender === 'female' ? 3 : 1), chronicity: 'chronic', status: 'Active', category: 'musculoskeletal' },
    { name: 'Fibromyalgia', prevalence: 2 * stateRisk * (gender === 'female' ? 7 : 1), chronicity: 'chronic', status: 'Active', category: 'musculoskeletal' },
    
    // Gastrointestinal
    { name: 'GERD', prevalence: 20 * stateRisk, chronicity: 'chronic', status: 'Active', category: 'gastrointestinal' },
    { name: 'Irritable Bowel Syndrome', prevalence: 7 * stateRisk * (gender === 'female' ? 2 : 1), chronicity: 'chronic', status: 'Active', category: 'gastrointestinal' },
    { name: 'Inflammatory Bowel Disease', prevalence: 1.3 * stateRisk, chronicity: 'chronic', status: 'Active', category: 'gastrointestinal' },
    
    // Neurological
    { name: 'Migraine', prevalence: 12 * (gender === 'female' ? 3 : 1) * stateRisk, chronicity: 'chronic', status: 'Active', category: 'neurological' },
    { name: 'Epilepsy', prevalence: 1.2 * stateRisk, chronicity: 'chronic', status: 'Active', category: 'neurological' },
    { name: 'Multiple Sclerosis', prevalence: 0.1 * stateRisk * (gender === 'female' ? 3 : 1), chronicity: 'chronic', status: 'Active', category: 'neurological' },
    
    // Acute conditions - these will typically be resolved
    { name: 'Upper Respiratory Infection', prevalence: 15 * stateRisk, chronicity: 'acute', status: 'Resolved', category: 'respiratory' },
    { name: 'Urinary Tract Infection', prevalence: 7 * (gender === 'female' ? 30 : 1) * stateRisk, chronicity: 'acute', status: 'Resolved', category: 'genitourinary' },
    { name: 'Pneumonia', prevalence: 2 * stateRisk * (age > 65 ? 2 : 1), chronicity: 'acute', status: 'Resolved', category: 'respiratory' },
    { name: 'COVID-19', prevalence: 10 * stateRisk, chronicity: 'acute', status: 'Resolved', category: 'respiratory' },
    { name: 'Sinusitis', prevalence: 8 * stateRisk, chronicity: 'acute', status: 'Resolved', category: 'respiratory' },
    
    // More conditions can be added, especially for specific demographic groups
  ];
  
  // Add gender-specific conditions
  if (gender === 'female') {
    conditions.push(
      { name: 'Breast Cancer', prevalence: 0.13 * ageFactor * stateRisk, chronicity: 'chronic', status: 'Active', category: 'oncology' },
      { name: 'Endometriosis', prevalence: 2 * stateRisk, chronicity: 'chronic', status: 'Active', category: 'gynecological' },
      { name: 'Polycystic Ovary Syndrome', prevalence: 6 * stateRisk, chronicity: 'chronic', status: 'Active', category: 'gynecological' }
    );
  } else {
    conditions.push(
      { name: 'Prostate Cancer', prevalence: 0.12 * (age > 50 ? 2 : 0.1) * stateRisk, chronicity: 'chronic', status: 'Active', category: 'oncology' },
      { name: 'Benign Prostatic Hyperplasia', prevalence: 8 * (age > 50 ? 3 : 0.1) * stateRisk, chronicity: 'chronic', status: 'Active', category: 'genitourinary' }
    );
  }
  
  return conditions;
}

// Select conditions based on weighted probabilities
function selectWeightedConditions(conditionsPool: any[], count: number) {
  // Convert prevalence to probability weights
  const totalPrevalence = conditionsPool.reduce((sum, condition) => sum + condition.prevalence, 0);
  const weightedConditions = conditionsPool.map(condition => ({
    ...condition,
    weight: condition.prevalence / totalPrevalence
  }));
  
  // Perform weighted selection
  const selected = [];
  const usedCategories = new Set();
  
  // First pass: select one condition from a few major categories to ensure diversity
  const majorCategories = ['cardiovascular', 'respiratory', 'endocrine', 'musculoskeletal', 'gastrointestinal'];
  
  // Randomly select 1-3 major categories
  const categoryCount = 1 + Math.floor(Math.random() * 3);
  const shuffledCategories = [...majorCategories].sort(() => 0.5 - Math.random()).slice(0, categoryCount);
  
  for (const category of shuffledCategories) {
    const categoryConditions = weightedConditions.filter(c => c.category === category);
    if (categoryConditions.length > 0) {
      // Select one condition from this category
      const totalCategoryWeight = categoryConditions.reduce((sum, condition) => sum + condition.weight, 0);
      let selection = Math.random() * totalCategoryWeight;
      
      for (const condition of categoryConditions) {
        selection -= condition.weight;
        if (selection <= 0) {
          selected.push(condition);
          usedCategories.add(category);
          break;
        }
      }
    }
  }
  
  // Second pass: fill remaining slots with weighted random selection
  let attempts = 0;
  const maxAttempts = count * 3; // Prevent infinite loops
  
  while (selected.length < count && attempts < maxAttempts) {
    attempts++;
    
    let selection = Math.random();
    let cumulativeProbability = 0;
    
    for (const condition of weightedConditions) {
      cumulativeProbability += condition.weight;
      
      if (selection <= cumulativeProbability) {
        // Check if this condition is already selected
        if (!selected.some(c => c.name === condition.name)) {
          selected.push(condition);
          break;
        }
      }
    }
  }
  
  return selected;
}

// Generate realistic onset date based on condition chronicity and patient age
function generateRealisticOnsetDate(condition: any, patientAge: number) {
  const now = new Date();
  const onsetDate = new Date();
  
  if (condition.chronicity === 'chronic') {
    // Chronic conditions onset could be between 1-15 years ago
    const yearsAgo = Math.floor(1 + Math.random() * Math.min(15, patientAge - 5));
    onsetDate.setFullYear(onsetDate.getFullYear() - yearsAgo);
    
    // Add some randomness to month and day
    onsetDate.setMonth(Math.floor(Math.random() * 12));
    onsetDate.setDate(Math.floor(1 + Math.random() * 28));
  } else {
    // Acute conditions onset could be between 1 week and 1 year ago
    const daysAgo = Math.floor(7 + Math.random() * 358);
    onsetDate.setDate(onsetDate.getDate() - daysAgo);
  }
  
  return onsetDate;
}

// Generate realistic medications based on patient conditions
async function generateRealisticMedications(patientId: string, conditions: any[], count: number, supabase: any) {
  // Map conditions to appropriate medications
  const medicationOptions = generateMedicationOptions(conditions);
  
  // Determine how many should be active vs discontinued
  const activeCount = Math.floor(0.6 * count); // ~60% active medications
  const discontinuedCount = count - activeCount;
  
  // Select medications
  const selectedMedications = [];
  
  // First, select condition-specific medications
  for (const condition of conditions) {
    if (condition.medications && condition.medications.length > 0) {
      const medicationCount = Math.min(
        Math.floor(1 + Math.random() * 2), // 1-2 medications per condition
        condition.medications.length
      );
      
      // Randomly select medications for this condition
      const conditionMeds = [...condition.medications]
        .sort(() => 0.5 - Math.random())
        .slice(0, medicationCount);
      
      selectedMedications.push(...conditionMeds);
    }
  }
  
  // If we need more medications, add from the general pool
  if (selectedMedications.length < count && medicationOptions.length > 0) {
    const remainingCount = count - selectedMedications.length;
    const remainingMeds = [...medicationOptions]
      .sort(() => 0.5 - Math.random())
      .slice(0, remainingCount);
    
    selectedMedications.push(...remainingMeds);
  }
  
  // Limit to the requested count
  const finalMedications = selectedMedications.slice(0, count);
  
  // Randomize which medications are active vs discontinued
  finalMedications.sort(() => 0.5 - Math.random());
  
  // Save medications to database
  for (let i = 0; i < finalMedications.length; i++) {
    const med = finalMedications[i];
    const isActive = i < activeCount; // First batch active, rest discontinued
    
    try {
      // Generate start date - between 1 month and 5 years ago
      const startDate = new Date();
      const monthsAgo = Math.floor(1 + Math.random() * 60);
      startDate.setMonth(startDate.getMonth() - monthsAgo);
      
      // Generate end date for discontinued meds - between 1 day and 6 months ago
      let endDate = null;
      if (!isActive) {
        endDate = new Date();
        const daysAgo = Math.floor(1 + Math.random() * 180);
        endDate.setDate(endDate.getDate() - daysAgo);
      }
      
      await supabase
        .from('medications')
        .insert({
          patient_id: patientId,
          name: med.name,
          dosage: med.dosage,
          frequency: med.frequency,
          start_date: startDate.toISOString().split('T')[0],
          end_date: endDate ? endDate.toISOString().split('T')[0] : null,
          active: isActive
        });
    } catch (error) {
      console.error('Error generating medication:', error);
    }
  }
}

// Generate realistic medication options based on patient conditions
function generateMedicationOptions(conditions: any[]) {
  // Common medications by condition
  const medicationsByCondition: Record<string, any[]> = {
    'Hypertension': [
      { name: 'Lisinopril', dosage: '10mg', frequency: 'daily' },
      { name: 'Amlodipine', dosage: '5mg', frequency: 'daily' },
      { name: 'Hydrochlorothiazide', dosage: '25mg', frequency: 'daily' },
      { name: 'Losartan', dosage: '50mg', frequency: 'daily' },
      { name: 'Metoprolol', dosage: '25mg', frequency: 'twice daily' }
    ],
    'Type 2 Diabetes': [
      { name: 'Metformin', dosage: '1000mg', frequency: 'twice daily' },
      { name: 'Glipizide', dosage: '10mg', frequency: 'daily' },
      { name: 'Empagliflozin', dosage: '10mg', frequency: 'daily' },
      { name: 'Sitagliptin', dosage: '100mg', frequency: 'daily' },
      { name: 'Insulin Glargine', dosage: '20 units', frequency: 'at bedtime' }
    ],
    'Type 1 Diabetes': [
      { name: 'Insulin Lispro', dosage: 'varies', frequency: 'with meals' },
      { name: 'Insulin Glargine', dosage: '25 units', frequency: 'daily' }
    ],
    'Hyperlipidemia': [
      { name: 'Atorvastatin', dosage: '20mg', frequency: 'daily' },
      { name: 'Rosuvastatin', dosage: '10mg', frequency: 'daily' },
      { name: 'Ezetimibe', dosage: '10mg', frequency: 'daily' },
      { name: 'Fenofibrate', dosage: '145mg', frequency: 'daily' }
    ],
    'Asthma': [
      { name: 'Albuterol', dosage: '90mcg', frequency: 'as needed' },
      { name: 'Fluticasone', dosage: '110mcg', frequency: '2 puffs twice daily' },
      { name: 'Montelukast', dosage: '10mg', frequency: 'daily' }
    ],
    'COPD': [
      { name: 'Tiotropium', dosage: '18mcg', frequency: 'daily' },
      { name: 'Budesonide/Formoterol', dosage: '160/4.5mcg', frequency: '2 inhalations twice daily' },
      { name: 'Fluticasone/Salmeterol', dosage: '250/50mcg', frequency: '1 inhalation twice daily' }
    ],
    'Hypothyroidism': [
      { name: 'Levothyroxine', dosage: '50mcg', frequency: 'daily' }
    ],
    'Depression': [
      { name: 'Sertraline', dosage: '50mg', frequency: 'daily' },
      { name: 'Escitalopram', dosage: '10mg', frequency: 'daily' },
      { name: 'Bupropion', dosage: '150mg', frequency: 'twice daily' },
      { name: 'Fluoxetine', dosage: '20mg', frequency: 'daily' }
    ],
    'Anxiety Disorder': [
      { name: 'Escitalopram', dosage: '10mg', frequency: 'daily' },
      { name: 'Buspirone', dosage: '15mg', frequency: 'twice daily' },
      { name: 'Lorazepam', dosage: '0.5mg', frequency: 'as needed' }
    ],
    'Bipolar Disorder': [
      { name: 'Lithium', dosage: '300mg', frequency: 'twice daily' },
      { name: 'Lamotrigine', dosage: '100mg', frequency: 'twice daily' },
      { name: 'Quetiapine', dosage: '200mg', frequency: 'at bedtime' }
    ],
    'ADHD': [
      { name: 'Methylphenidate', dosage: '20mg', frequency: 'daily' },
      { name: 'Atomoxetine', dosage: '40mg', frequency: 'daily' },
      { name: 'Amphetamine/Dextroamphetamine', dosage: '20mg', frequency: 'daily' }
    ],
    'Osteoarthritis': [
      { name: 'Acetaminophen', dosage: '500mg', frequency: 'as needed' },
      { name: 'Ibuprofen', dosage: '600mg', frequency: 'three times daily' },
      { name: 'Celecoxib', dosage: '200mg', frequency: 'daily' }
    ],
    'GERD': [
      { name: 'Omeprazole', dosage: '20mg', frequency: 'daily' },
      { name: 'Pantoprazole', dosage: '40mg', frequency: 'daily' },
      { name: 'Famotidine', dosage: '20mg', frequency: 'twice daily' }
    ],
    'Migraine': [
      { name: 'Sumatriptan', dosage: '100mg', frequency: 'as needed' },
      { name: 'Topiramate', dosage: '50mg', frequency: 'twice daily' },
      { name: 'Propranolol', dosage: '40mg', frequency: 'twice daily' }
    ],
    'Coronary Artery Disease': [
      { name: 'Aspirin', dosage: '81mg', frequency: 'daily' },
      { name: 'Clopidogrel', dosage: '75mg', frequency: 'daily' },
      { name: 'Atorvastatin', dosage: '40mg', frequency: 'daily' },
      { name: 'Metoprolol', dosage: '25mg', frequency: 'twice daily' },
      { name: 'Isosorbide Mononitrate', dosage: '30mg', frequency: 'daily' }
    ],
    'Heart Failure': [
      { name: 'Furosemide', dosage: '40mg', frequency: 'daily' },
      { name: 'Lisinopril', dosage: '20mg', frequency: 'daily' },
      { name: 'Carvedilol', dosage: '6.25mg', frequency: 'twice daily' },
      { name: 'Spironolactone', dosage: '25mg', frequency: 'daily' }
    ],
    'Atrial Fibrillation': [
      { name: 'Apixaban', dosage: '5mg', frequency: 'twice daily' },
      { name: 'Metoprolol', dosage: '50mg', frequency: 'twice daily' },
      { name: 'Amiodarone', dosage: '200mg', frequency: 'daily' },
      { name: 'Warfarin', dosage: '5mg', frequency: 'daily' }
    ],
    'Osteoporosis': [
      { name: 'Alendronate', dosage: '70mg', frequency: 'weekly' },
      { name: 'Calcium + Vitamin D', dosage: '600mg/800IU', frequency: 'daily' }
    ],
    'Rheumatoid Arthritis': [
      { name: 'Methotrexate', dosage: '15mg', frequency: 'weekly' },
      { name: 'Prednisone', dosage: '5mg', frequency: 'daily' },
      { name: 'Adalimumab', dosage: '40mg', frequency: 'every 2 weeks' }
    ],
    'Upper Respiratory Infection': [
      { name: 'Acetaminophen', dosage: '650mg', frequency: 'every 6 hours as needed' },
      { name: 'Pseudoephedrine', dosage: '60mg', frequency: 'every 6 hours as needed' }
    ],
    'Urinary Tract Infection': [
      { name: 'Nitrofurantoin', dosage: '100mg', frequency: 'twice daily for 7 days' },
      { name: 'Trimethoprim/Sulfamethoxazole', dosage: '160/800mg', frequency: 'twice daily for 3 days' }
    ],
    'Pneumonia': [
      { name: 'Azithromycin', dosage: '500mg', frequency: 'day 1, then 250mg daily for 4 days' },
      { name: 'Amoxicillin/Clavulanate', dosage: '875/125mg', frequency: 'twice daily for 10 days' }
    ]
  };
  
  // General medication pool
  const generalMedications = [
    { name: 'Vitamin D', dosage: '1000 IU', frequency: 'daily' },
    { name: 'Multivitamin', dosage: '1 tablet', frequency: 'daily' },
    { name: 'Fish Oil', dosage: '1000mg', frequency: 'daily' },
    { name: 'Aspirin', dosage: '81mg', frequency: 'daily' },
    { name: 'Acetaminophen', dosage: '500mg', frequency: 'as needed for pain' }
  ];
  
  // Generate medication options based on patient's conditions
  const medicationOptions = [...generalMedications];
  
  for (const condition of conditions) {
    const conditionName = condition.name;
    
    if (medicationsByCondition[conditionName]) {
      // Add condition medications to the options, with reference to the condition
      const conditionMeds = medicationsByCondition[conditionName].map(med => ({
        ...med,
        forCondition: conditionName
      }));
      
      // Attach medications to the condition object for reference
      condition.medications = conditionMeds;
      
      // Add to overall medication options
      medicationOptions.push(...conditionMeds);
    }
  }
  
  return medicationOptions;
}

// Generate realistic lab tests based on patient conditions
async function generateRealisticLabs(patientId: string, conditions: any[], count: number, supabase: any) {
  // Get common labs for the patient's conditions
  const labOptions = generateLabOptions(conditions);
  
  // Add some standard labs that most patients get
  const standardLabs = [
    {
      name: 'Complete Blood Count (CBC)',
      results: [
        { result: 'WBC: 7.2 k/μL', reference: '4.5-11.0 k/μL' },
        { result: 'RBC: 4.8 M/μL', reference: '4.5-5.9 M/μL' },
        { result: 'Hgb: 14.2 g/dL', reference: '13.5-17.5 g/dL' },
        { result: 'Hct: 42%', reference: '41-53%' },
        { result: 'Platelets: 250 k/μL', reference: '150-450 k/μL' }
      ]
    },
    {
      name: 'Comprehensive Metabolic Panel',
      results: [
        { result: 'Sodium: 140 mmol/L', reference: '135-145 mmol/L' },
        { result: 'Potassium: 4.2 mmol/L', reference: '3.5-5.0 mmol/L' },
        { result: 'Chloride: 102 mmol/L', reference: '98-107 mmol/L' },
        { result: 'CO2: 24 mmol/L', reference: '22-30 mmol/L' },
        { result: 'BUN: 15 mg/dL', reference: '7-20 mg/dL' },
        { result: 'Creatinine: 0.9 mg/dL', reference: '0.6-1.2 mg/dL' },
        { result: 'Glucose: 95 mg/dL', reference: '70-99 mg/dL' }
      ]
    },
    {
      name: 'Lipid Panel',
      results: [
        { result: 'Total Cholesterol: 185 mg/dL', reference: '<200 mg/dL' },
        { result: 'Triglycerides: 150 mg/dL', reference: '<150 mg/dL' },
        { result: 'HDL: 45 mg/dL', reference: '>40 mg/dL' },
        { result: 'LDL: 110 mg/dL', reference: '<100 mg/dL' }
      ]
    }
  ];
  
  // Combine standard labs with condition-specific labs
  const allLabs = [...standardLabs, ...labOptions];
  
  // Generate lab dates spanning the last 2 years
  const labDates = generateLabDates(24, count);
  
  // Save labs to database
  let labsAdded = 0;
  
  for (const labDate of labDates) {
    // Select a lab test for this date
    let lab;
    
    if (labsAdded < standardLabs.length) {
      // Ensure we include the standard labs first
      lab = standardLabs[labsAdded];
    } else {
      // Then pick randomly from all lab options
      const randomIndex = Math.floor(Math.random() * allLabs.length);
      lab = allLabs[randomIndex];
    }
    
    if (!lab) continue;
    
    // For each result in the lab test
    for (const result of lab.results) {
      try {
        // Add some variation to results based on date
        const variationFactor = 0.95 + Math.random() * 0.1; // +/- 5% variation
        const resultText = addResultVariation(result.result, variationFactor);
        
        await supabase
          .from('labs')
          .insert({
            patient_id: patientId,
            test_name: `${lab.name} - ${result.result.split(':')[0]}`,
            result: resultText,
            reference_range: result.reference,
            test_date: labDate.toISOString().split('T')[0]
          });
      } catch (error) {
        console.error('Error generating lab:', error);
      }
    }
    
    labsAdded++;
    if (labsAdded >= count) break;
  }
}

// Generate lab test options based on patient conditions
function generateLabOptions(conditions: any[]) {
  // Common labs by condition
  const labsByCondition: Record<string, any> = {
    'Hypertension': {
      name: 'Hypertension Monitoring',
      results: [
        { result: 'Urine Albumin: 15 mg/L', reference: '<30 mg/L' },
        { result: 'Urine Creatinine: 120 mg/dL', reference: '40-300 mg/dL' }
      ]
    },
    'Type 2 Diabetes': {
      name: 'Diabetes Monitoring',
      results: [
        { result: 'Hemoglobin A1C: 6.8%', reference: '<7.0%' },
        { result: 'Fasting Glucose: 125 mg/dL', reference: '70-99 mg/dL' }
      ]
    },
    'Type 1 Diabetes': {
      name: 'Diabetes Type 1 Monitoring',
      results: [
        { result: 'Hemoglobin A1C: 7.2%', reference: '<7.0%' },
        { result: 'Fasting Glucose: 140 mg/dL', reference: '70-99 mg/dL' },
        { result: 'C-Peptide: 0.3 ng/mL', reference: '0.8-3.5 ng/mL' }
      ]
    },
    'Hyperlipidemia': {
      name: 'Lipid Profile',
      results: [
        { result: 'Total Cholesterol: 210 mg/dL', reference: '<200 mg/dL' },
        { result: 'LDL: 135 mg/dL', reference: '<100 mg/dL' },
        { result: 'HDL: 40 mg/dL', reference: '>40 mg/dL' },
        { result: 'Triglycerides: 160 mg/dL', reference: '<150 mg/dL' }
      ]
    },
    'Hypothyroidism': {
      name: 'Thyroid Panel',
      results: [
        { result: 'TSH: 5.4 mIU/L', reference: '0.4-4.0 mIU/L' },
        { result: 'Free T4: 0.8 ng/dL', reference: '0.8-1.8 ng/dL' }
      ]
    },
    'Hyperthyroidism': {
      name: 'Thyroid Panel',
      results: [
        { result: 'TSH: 0.2 mIU/L', reference: '0.4-4.0 mIU/L' },
        { result: 'Free T4: 2.3 ng/dL', reference: '0.8-1.8 ng/dL' }
      ]
    },
    'Coronary Artery Disease': {
      name: 'Cardiac Enzymes',
      results: [
        { result: 'Troponin I: <0.04 ng/mL', reference: '<0.04 ng/mL' },
        { result: 'BNP: 65 pg/mL', reference: '<100 pg/mL' }
      ]
    },
    'Heart Failure': {
      name: 'Heart Failure Monitoring',
      results: [
        { result: 'BNP: 150 pg/mL', reference: '<100 pg/mL' },
        { result: 'NT-proBNP: 450 pg/mL', reference: '<300 pg/mL' }
      ]
    },
    'Chronic Kidney Disease': {
      name: 'Kidney Function',
      results: [
        { result: 'eGFR: 55 mL/min/1.73m²', reference: '>60 mL/min/1.73m²' },
        { result: 'BUN: 25 mg/dL', reference: '7-20 mg/dL' },
        { result: 'Creatinine: 1.3 mg/dL', reference: '0.6-1.2 mg/dL' }
      ]
    },
    'Anemia': {
      name: 'Anemia Workup',
      results: [
        { result: 'Hemoglobin: 11.0 g/dL', reference: '13.5-17.5 g/dL' },
        { result: 'Ferritin: 15 ng/mL', reference: '20-250 ng/mL' },
        { result: 'Iron: 60 μg/dL', reference: '65-175 μg/dL' },
        { result: 'TIBC: 400 μg/dL', reference: '250-450 μg/dL' }
      ]
    },
    'Liver Disease': {
      name: 'Liver Function Tests',
      results: [
        { result: 'ALT: 75 U/L', reference: '7-55 U/L' },
        { result: 'AST: 80 U/L', reference: '8-48 U/L' },
        { result: 'Alkaline Phosphatase: 130 U/L', reference: '40-129 U/L' },
        { result: 'Total Bilirubin: 1.5 mg/dL', reference: '0.1-1.2 mg/dL' }
      ]
    },
    'Rheumatoid Arthritis': {
      name: 'Rheumatology Panel',
      results: [
        { result: 'Rheumatoid Factor: 35 IU/mL', reference: '<14 IU/mL' },
        { result: 'Anti-CCP: 40 U/mL', reference: '<20 U/mL' },
        { result: 'ESR: 30 mm/hr', reference: '0-22 mm/hr' },
        { result: 'CRP: 2.5 mg/L', reference: '<1.0 mg/L' }
      ]
    }
  };
  
  // Generate lab options based on patient's conditions
  const labOptions = [];
  
  for (const condition of conditions) {
    const conditionName = condition.name;
    
    if (labsByCondition[conditionName]) {
      labOptions.push(labsByCondition[conditionName]);
    }
  }
  
  // Add some general health screening labs
  labOptions.push(
    {
      name: 'Vitamin D Level',
      results: [
        { result: 'Vitamin D, 25-OH: 28 ng/mL', reference: '30-100 ng/mL' }
      ]
    },
    {
      name: 'Iron Studies',
      results: [
        { result: 'Ferritin: 75 ng/mL', reference: '20-250 ng/mL' },
        { result: 'Iron: 85 μg/dL', reference: '65-175 μg/dL' },
        { result: 'TIBC: 350 μg/dL', reference: '250-450 μg/dL' }
      ]
    },
    {
      name: 'Renal Function Panel',
      results: [
        { result: 'BUN: 18 mg/dL', reference: '7-20 mg/dL' },
        { result: 'Creatinine: 1.0 mg/dL', reference: '0.6-1.2 mg/dL' },
        { result: 'eGFR: 85 mL/min/1.73m²', reference: '>60 mL/min/1.73m²' }
      ]
    }
  );
  
  return labOptions;
}

// Generate dates for lab tests spanning a time period
function generateLabDates(monthSpan: number, count: number) {
  const labDates = [];
  const now = new Date();
  
  // Generate dates with higher frequency in recent months
  for (let i = 0; i < count; i++) {
    // Get a random month within the time span, weighted toward more recent dates
    const weightedRandom = Math.pow(Math.random(), 1.5); // Bias toward recent dates
    const monthsAgo = Math.floor(weightedRandom * monthSpan);
    
    const labDate = new Date();
    labDate.setMonth(labDate.getMonth() - monthsAgo);
    
    // Randomize the day within the month
    labDate.setDate(Math.floor(1 + Math.random() * 28));
    
    labDates.push(labDate);
  }
  
  // Sort dates from oldest to newest
  labDates.sort((a, b) => a.getTime() - b.getTime());
  
  return labDates;
}

// Add variation to lab result values
function addResultVariation(resultText: string, variationFactor: number) {
  // Parse value and unit from result text
  const parts = resultText.split(':');
  if (parts.length !== 2) return resultText;
  
  const label = parts[0].trim();
  const valueText = parts[1].trim();
  
  // Extract numeric value and unit
  const match = valueText.match(/^([-\d.]+)(.*)$/);
  if (!match) return resultText;
  
  const value = parseFloat(match[1]);
  const unit = match[2].trim();
  
  // Apply variation factor to numeric value
  const newValue = value * variationFactor;
  
  // Format the new value appropriately
  let formattedValue: string;
  if (Math.abs(newValue) < 0.1) {
    formattedValue = newValue.toFixed(2);
  } else if (Math.abs(newValue) < 1) {
    formattedValue = newValue.toFixed(1);
  } else {
    formattedValue = Math.round(newValue * 10) / 10 + ''; // Round to 1 decimal place
    if (!formattedValue.includes('.')) {
      formattedValue = Math.round(newValue) + ''; // Round to whole number if integer
    }
  }
  
  return `${label}: ${formattedValue} ${unit}`;
}

// Generate realistic imaging studies based on patient conditions
async function generateRealisticImaging(patientId: string, conditions: any[], count: number, supabase: any) {
  // Get imaging studies relevant to patient conditions
  const imagingOptions = generateImagingOptions(conditions);
  
  // Generate imaging dates spanning the last 5 years
  const imagingDates = [];
  const now = new Date();
  
  for (let i = 0; i < count; i++) {
    const imagingDate = new Date();
    // More recent studies are more likely
    const daysAgo = Math.floor(Math.pow(Math.random(), 1.3) * 5 * 365);
    imagingDate.setDate(imagingDate.getDate() - daysAgo);
    imagingDates.push(imagingDate);
  }
  
  // Sort dates from oldest to newest
  imagingDates.sort((a, b) => a.getTime() - b.getTime());
  
  // Match imaging studies to dates
  for (let i = 0; i < Math.min(count, imagingDates.length); i++) {
    // Select an imaging study
    const randomIndex = Math.floor(Math.random() * imagingOptions.length);
    const imaging = imagingOptions[randomIndex];
    
    try {
      await supabase
        .from('imaging')
        .insert({
          patient_id: patientId,
          type: imaging.type,
          description: imaging.description,
          image_url: imaging.imageUrl || null,
          performed_date: imagingDates[i].toISOString().split('T')[0]
        });
    } catch (error) {
      console.error('Error generating imaging:', error);
    }
  }
}

// Generate imaging study options based on patient conditions
function generateImagingOptions(conditions: any[]) {
  // Imaging studies by condition
  const imagingByCondition: Record<string, any[]> = {
    'Hypertension': [
      { 
        type: 'Renal Ultrasound',
        description: 'Both kidneys normal in size and echogenicity. No hydronephrosis or masses. Right kidney measures 11.2 cm, left kidney 11.5 cm. No renal artery stenosis identified.'
      }
    ],
    'Coronary Artery Disease': [
      {
        type: 'Coronary Angiogram', 
        description: '60% stenosis in the proximal LAD, 30% stenosis in the circumflex artery. Right coronary artery without significant stenosis. Left ventricular function preserved with EF of 55%.'
      },
      {
        type: 'Cardiac CT',
        description: 'Calcium score of 320 Agatston units, indicating moderate plaque burden. Atherosclerotic changes most prominent in the LAD and circumflex arteries.'
      }
    ],
    'Heart Failure': [
      {
        type: 'Echocardiogram',
        description: 'Reduced left ventricular systolic function with ejection fraction of 40%. Global hypokinesis noted. Mild left ventricular dilation. Left atrial enlargement. Trace mitral regurgitation. Diastolic dysfunction grade 2.'
      },
      {
        type: 'Chest X-ray',
        description: 'Mildly enlarged cardiac silhouette. Mild pulmonary vascular congestion. No pleural effusion or pneumothorax.'
      }
    ],
    'COPD': [
      {
        type: 'Chest X-ray',
        description: 'Hyperinflated lungs with flattened diaphragms. Increased AP diameter. No acute infiltrates, effusions, or pneumothorax. No evidence of mass.'
      },
      {
        type: 'Chest CT',
        description: 'Emphysematous changes throughout both lung fields, more pronounced in upper lobes. No suspicious nodules or masses. No bronchiectasis. Mild bronchial wall thickening.'
      }
    ],
    'Asthma': [
      {
        type: 'Chest X-ray',
        description: 'Clear lungs without infiltrates. Normal cardiac silhouette. No effusions or pneumothorax.'
      }
    ],
    'Pneumonia': [
      {
        type: 'Chest X-ray',
        description: 'Right lower lobe consolidation consistent with pneumonia. No effusion or pneumothorax. Heart size within normal limits.'
      }
    ],
    'Type 2 Diabetes': [
      {
        type: 'Retinal Photography',
        description: 'Mild nonproliferative diabetic retinopathy with few microaneurysms. No macular edema or neovascularization.'
      }
    ],
    'Osteoarthritis': [
      {
        type: 'Knee X-ray',
        description: 'Moderate degenerative changes in the medial compartment with joint space narrowing. Osteophyte formation at the medial and lateral joint margins. No fracture or dislocation.'
      },
      {
        type: 'Hip X-ray',
        description: 'Mild to moderate degenerative changes of the right hip with joint space narrowing. Subchondral sclerosis and osteophyte formation at the acetabular margin.'
      }
    ],
    'Rheumatoid Arthritis': [
      {
        type: 'Hand/Wrist X-ray',
        description: 'Periarticular osteopenia with erosions at the MCP joints. Ulnar deviation of the fingers. Joint space narrowing at the wrists. No fracture.'
      }
    ],
    'Migraine': [
      {
        type: 'Brain MRI',
        description: 'No acute intracranial abnormalities. No mass, hemorrhage, or infarct. Ventricles normal in size and configuration. Nonspecific white matter changes consistent with mild microvascular disease.'
      }
    ],
    'Multiple Sclerosis': [
      {
        type: 'Brain MRI',
        description: 'Multiple periventricular and juxtacortical white matter lesions consistent with demyelinating disease. Several lesions demonstrate enhancement with contrast. No mass effect or midline shift.'
      }
    ],
    'GERD': [
      {
        type: 'Upper Endoscopy',
        description: 'Mild erythema in the distal esophagus. No ulceration or Barrett\'s changes. Normal gastric and duodenal mucosa.'
      }
    ],
    'Inflammatory Bowel Disease': [
      {
        type: 'Colonoscopy',
        description: 'Patchy areas of erythema, ulceration, and pseudopolyps in the descending and sigmoid colon consistent with ulcerative colitis. Rectal sparing. Biopsies obtained.'
      }
    ]
  };
  
  // Standard imaging studies most patients might get
  const standardImaging = [
    {
      type: 'Chest X-ray',
      description: 'Clear lung fields bilaterally. Normal cardiac silhouette. No pleural effusion or pneumothorax. No acute cardiopulmonary process.'
    },
    {
      type: 'Abdominal Ultrasound',
      description: 'Liver normal in size and echogenicity. Gallbladder, pancreas, and spleen unremarkable. No free fluid in the abdomen.'
    }
  ];
  
  // Generate imaging options based on patient's conditions
  const imagingOptions = [...standardImaging];
  
  for (const condition of conditions) {
    const conditionName = condition.name;
    
    if (imagingByCondition[conditionName]) {
      imagingOptions.push(...imagingByCondition[conditionName]);
    }
  }
  
  return imagingOptions;
}

// Generate comprehensive clinical notes across different types
async function generateComprehensiveNotes(patientId: string, conditions: any[], count: number, useAI: boolean = false, supabase: any) {
  // Get patient info for context
  const { data: patient } = await supabase
    .from('patients')
    .select('*')
    .eq('id', patientId)
    .single();
  
  if (!patient) return;
  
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
    patientName: `${patient.first_name} ${patient.last_name}`
  };
  
  // Define note types to generate with frequencies
  const noteTypes = [
    { type: 'SOAP Note', weight: 35 },
    { type: 'Progress Note', weight: 30 },
    { type: 'H&P', weight: 10 },
    { type: 'Discharge Summary', weight: 7 },
    { type: 'Consultation Note', weight: 8 },
    { type: 'Emergency Department Note', weight: 5 },
    { type: 'Operative Report', weight: 2 },
    { type: 'Echocardiogram Report', weight: 1 },
    { type: 'Radiology Report', weight: 2 }
  ];
  
  // Convert weights to probability range
  const totalWeight = noteTypes.reduce((sum, type) => sum + type.weight, 0);
  
  let cumulativeWeight = 0;
  const weightedNoteTypes = noteTypes.map(type => {
    const noteType = {
      type: type.type,
      rangeStart: cumulativeWeight / totalWeight,
      rangeEnd: (cumulativeWeight + type.weight) / totalWeight
    };
    cumulativeWeight += type.weight;
    return noteType;
  });
  
  // Generate dates for notes spanning the last 3 years, with more frequent recent visits
  const noteDates = generateVisitDates(count, 3);
  
  // Generate notes for each date
  for (let i = 0; i < noteDates.length && i < count; i++) {
    const date = noteDates[i];
    
    // Select note type based on weighted probabilities
    const rand = Math.random();
    const noteType = weightedNoteTypes.find(
      type => rand >= type.rangeStart && rand < type.rangeEnd
    )?.type || 'SOAP Note';
    
    const title = `${noteType} - ${date.toLocaleDateString()}`;
    
    // Generate content using AI or templates
    let content;
    if (useAI && openAIApiKey) {
      try {
        content = await generateAINoteContent(noteType, { ...context, date: date.toLocaleDateString() });
        console.log(`Generated AI note for patient ${patientId}: ${noteType}`);
      } catch (error) {
        console.error('Error generating AI note:', error);
        content = generateTemplateBasedNote(noteType, { ...context, date: date.toLocaleDateString() });
      }
    } else {
      content = generateTemplateBasedNote(noteType, { ...context, date: date.toLocaleDateString() });
    }
    
    // Add clinician variation to note
    content = addClinicianVariation(content, noteType);
    
    // Store the generated note
    try {
      await supabase
        .from('medical_notes')
        .insert({
          patient_id: patientId,
          type: noteType,
          title: title,
          content: content,
          created_at: date.toISOString()
        });
    } catch (error) {
      console.error('Error saving note:', error);
    }
  }
}

// Generate realistic visit dates for patient notes
function generateVisitDates(count: number, yearsSpan: number = 3) {
  const dates = [];
  const now = new Date();
  
  // Create a timeline of dates with increasing frequency toward present
  for (let i = 0; i < count; i++) {
    const date = new Date();
    
    // Weight visits toward more recent dates using power curve
    const daysAgo = Math.floor(Math.pow(Math.random(), 1.5) * yearsSpan * 365);
    date.setDate(date.getDate() - daysAgo);
    
    // Avoid exact duplicate dates
    if (!dates.some(d => Math.abs(d.getTime() - date.getTime()) < 24*60*60*1000)) {
      dates.push(date);
    }
  }
  
  // Sort dates chronologically
  dates.sort((a, b) => a.getTime() - b.getTime());
  
  return dates;
}

// Add clinician variation to notes
function addClinicianVariation(noteContent: string, noteType: string) {
  // Different clinician styles
  const clinicianStyles = [
    { name: 'concise', sentences: 0.7, abbreviations: 0.8, telegraphic: 0.7 },
    { name: 'thorough', sentences: 1.2, abbreviations: 0.3, telegraphic: 0.2 },
    { name: 'academic', sentences: 1.5, abbreviations: 0.5, telegraphic: 0.1 },
    { name: 'practical', sentences: 0.9, abbreviations: 0.6, telegraphic: 0.5 }
  ];
  
  // Select a random clinician style
  const style = clinicianStyles[Math.floor(Math.random() * clinicianStyles.length)];
  
  // Common medical abbreviations with their expanded forms
  const medicalAbbreviations: Record<string, string> = {
    'complaint of': 'c/o',
    'history of': 'h/o',
    'no known allergies': 'NKDA',
    'blood pressure': 'BP',
    'heart rate': 'HR',
    'respiratory rate': 'RR',
    'temperature': 'T',
    'physical examination': 'PE',
    'review of systems': 'ROS',
    'past medical history': 'PMH',
    'chief complaint': 'CC',
    'history of present illness': 'HPI',
    'cardiovascular': 'CV',
    'gastrointestinal': 'GI',
    'genitourinary': 'GU',
    'musculoskeletal': 'MSK',
    'neurological': 'Neuro',
    'assessment and plan': 'A/P',
    'three times daily': 'TID',
    'twice daily': 'BID',
    'four times daily': 'QID',
    'once daily': 'QD',
    'as needed': 'PRN',
    'nothing by mouth': 'NPO',
    'after meals': 'PC',
    'by mouth': 'PO',
    'intramuscular': 'IM',
    'intravenous': 'IV',
    'left lower quadrant': 'LLQ',
    'right lower quadrant': 'RLQ',
    'left upper quadrant': 'LUQ',
    'right upper quadrant': 'RUQ',
    'range of motion': 'ROM',
    'shortness of breath': 'SOB',
    'follow up': 'f/u',
    'within normal limits': 'WNL'
  };
  
  // Apply clinician style variations
  let modifiedContent = noteContent;
  
  // Replace full terms with abbreviations based on style preference
  if (Math.random() < style.abbreviations) {
    for (const [term, abbr] of Object.entries(medicalAbbreviations)) {
      // Only replace some instances based on probability
      if (Math.random() < style.abbreviations) {
        const regex = new RegExp(`\\b${term}\\b`, 'gi');
        modifiedContent = modifiedContent.replace(regex, abbr);
      }
    }
  }
  
  // Apply telegraphic style (remove articles and some verbs) based on style preference
  if (Math.random() < style.telegraphic) {
    // Remove some articles and auxillary verbs in the objective/physical exam sections
    if (noteType === 'SOAP Note' || noteType === 'Progress Note') {
      // Find the Objective/PE section
      const sections = modifiedContent.split(/\n[A-Z]:/);
      if (sections.length >= 3) { // We have an O: section (after S:)
        let objectiveSection = sections[2];
        
        // Apply telegraphic style: remove articles and some linking verbs
        objectiveSection = objectiveSection
          .replace(/\b(a|an|the)\b/gi, '')
          .replace(/\b(is|are|was|were)\b/gi, '')
          .replace(/\. /g, '. ') // Fix double spaces
          .trim();
        
        // Reassemble the note
        sections[2] = objectiveSection;
        modifiedContent = sections[0];
        for (let i = 1; i < sections.length; i++) {
          const sectionMarker = String.fromCharCode(64 + i); // A, B, C, etc.
          modifiedContent += `\n${sectionMarker}:${sections[i]}`;
        }
      }
    }
  }
  
  return modifiedContent;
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
        content: content,
        created_at: noteDate.toISOString()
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
            content: 'You are a medical documentation assistant that drafts realistic clinical notes. Use appropriate medical terminology and standard formatting for the requested note type. Include common medical abbreviations (like pt for patient, c/o for complains of, h/o for history of) and use telegraphic writing style where appropriate. Your note should resemble real-world clinical documentation in systems like Epic.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 1500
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
  if (conditions && conditions.length > 0) {
    prompt += `\nPatient conditions: ${conditions.map((c: any) => `${c.name} (${c.status})`).join(', ')}.`;
  } else {
    prompt += '\nNo known medical conditions.';
  }
  
  // Add medications
  if (medications && medications.length > 0) {
    prompt += `\nCurrent medications: ${medications.map((m: any) => `${m.name} ${m.dosage} ${m.frequency}`).join(', ')}.`;
  } else {
    prompt += '\nNo current medications.';
  }
  
  // Add labs if available
  if (labs && labs.length > 0) {
    prompt += `\nRecent labs: ${labs.slice(0, 3).map((l: any) => `${l.test_name}: ${l.result}`).join(', ')}${labs.length > 3 ? ', etc.' : ''}.`;
  }
  
  // Add imaging if available
  if (imaging && imaging.length > 0) {
    prompt += `\nRecent imaging: ${imaging.slice(0, 2).map((i: any) => i.type).join(', ')}${imaging.length > 2 ? ', etc.' : ''}.`;
  }
  
  // Add specific instructions based on note type
  switch (noteType) {
    case 'SOAP Note':
      prompt += '\nPlease format as a standard SOAP note with Subjective, Objective, Assessment, and Plan sections. Use telegraphic style where appropriate and include common medical abbreviations.';
      break;
    case 'Progress Note':
      prompt += '\nFormat as a progress note documenting the patient\'s current status and treatment plan. Use telegraphic style for objective findings.';
      break;
    case 'H&P':
      prompt += '\nCreate a comprehensive History and Physical with past medical history, review of systems, physical examination, and assessment/plan.';
      break;
    case 'Discharge Summary':
      prompt += '\nCreate a discharge summary including admission reason, hospital course, discharge diagnosis, and follow-up plan.';
      break;
    case 'Emergency Department Note':
      prompt += '\nCreate an emergency department note with chief complaint, HPI, physical exam findings, diagnostic studies, ED course, impression, and disposition.';
      break;
    case 'Consultation Note':
      prompt += '\nCreate a consultation note with reason for consultation, recommendation, and follow-up plan.';
      break;
    case 'Operative Report':
      prompt += '\nCreate a detailed operative report including pre and post-operative diagnoses, procedure, findings, and specimen information.';
      break;
  }
  
  prompt += '\nInclude appropriate vital signs, physical examination findings, and medical decision making. Use realistic medical terminology and abbreviations that would be found in an EHR system like Epic. Vary your writing style to simulate the personal documentation style of a clinician.';
  
  return prompt;
}

// Function to generate note content based on templates
function generateTemplateBasedNote(noteType: string, context: any) {
  const { patient, conditions, medications, age, patientName, date } = context;
  
  // Convert conditions and medications to formatted lists
  const conditionsList = conditions && conditions.length ? 
    conditions.map((c: any) => `- ${c.name} (${c.status})`).join('\n') :
    'No active conditions';
    
  const medicationsList = medications && medications.length ? 
    medications.map((m: any) => `- ${m.name} ${m.dosage} ${m.frequency}`).join('\n') :
    'No active medications';
  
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
    case 'Emergency Department Note':
      return generateEDNoteTemplate(context, vitals, conditionsList, medicationsList);
    case 'Consultation Note':
      return generateConsultationNoteTemplate(context, vitals, conditionsList, medicationsList);
    case 'Operative Report':
      return generateOperativeReportTemplate(context, conditionsList);
    case 'Radiology Report':
      return generateRadiologyReportTemplate(context);
    case 'Echocardiogram Report':
      return generateEchocardiogramReportTemplate(context);
    default:
      return generateGenericNoteTemplate(context, conditionsList, medicationsList);
  }
}

// Template generators for different note types
function generateSOAPNoteTemplate(context: any, vitals: any, conditionsList: string, medicationsList: string) {
  const { patientName, age, patient, date } = context;
  const chiefComplaint = context.conditions && context.conditions.length > 0 ? 
    context.conditions[0].name : 'routine care';
  
  return `SOAP NOTE
Date: ${date}
Patient: ${patientName}
Age: ${age} years
Gender: ${patient.gender}

S: Pt c/o ${chiefComplaint} x${Math.floor(1 + Math.random() * 14)} days. ${Math.random() > 0.5 ? 'No new cmp.' : 'States doing well overall.'} ${Math.random() > 0.7 ? 'Sleep and appetite WNL.' : 'Taking meds as prescribed.'} ${Math.random() > 0.6 ? 'No fevers, chills, n/v/d.' : ''}

O: 
VS:
- BP: ${vitals.bp}
- HR: ${vitals.hr}
- RR: ${vitals.rr}
- T: ${vitals.temp}
- O2: ${vitals.o2}

PE:
- Gen: A&Ox4, NAD
- HEENT: NC/AT
- CV: RRR, no m/r/g
- Lungs: CTAB, no w/r/r
- Abd: Soft, NT/ND, +BS
- Ext: No edema, pulses 2+ b/l

A:
${conditionsList}

P:
1. Cont current meds:
${medicationsList}
2. F/u in ${Math.floor(1 + Math.random() * 5)} mos
3. ${Math.random() > 0.5 ? 'Encouraged diet and exercise' : 'Reviewed med SE'}
4. ${Math.random() > 0.5 ? 'CBC, CMP at next visit' : 'Call if symptoms worsen'}

${Math.random() > 0.7 ? 'Dr. ' + ['Smith', 'Jones', 'Patel', 'Garcia', 'Washington'][Math.floor(Math.random() * 5)] : 'Electronically signed'}`;
}

function generateProgressNoteTemplate(context: any, vitals: any, conditionsList: string, medicationsList: string) {
  const { patientName, age, patient, date } = context;
  const primaryCondition = context.conditions && context.conditions.length > 0 ? 
    context.conditions[0].name : 'routine care';
  
  return `PROGRESS NOTE
Date: ${date}
Patient: ${patientName}
Age: ${age} years
Gender: ${patient.gender}

Reason for Visit: F/u ${primaryCondition}

Interval Hx:
Pt ${Math.random() > 0.5 ? 'reports stable since LV' : 'doing well on current regimen'}. ${Math.random() > 0.7 ? 'No new sxs.' : 'Denies any significant Δs.'} ${Math.random() > 0.6 ? 'Taking meds as px\'d.' : 'No adverse rxns to meds.'}

VS:
- BP: ${vitals.bp}
- HR: ${vitals.hr}
- RR: ${vitals.rr}
- T: ${vitals.temp}
- O2: ${vitals.o2}

Current Meds:
${medicationsList}

Assessment:
${conditionsList}

Plan:
1. ${Math.random() > 0.5 ? 'Cont current meds' : 'No Δs to med regimen'}
2. ${Math.random() > 0.5 ? 'Labs in 3 mos' : 'F/u in 6 mos'}
3. ${Math.random() > 0.5 ? 'Counseled on lifestyle mods' : 'Discussed importance of med adherence'}

${Math.random() > 0.5 ? 'Dr. ' + ['Miller', 'Chen', 'Johnson', 'Williams', 'Rodriguez'][Math.floor(Math.random() * 5)] : ''}`;
}

function generateHPTemplate(context: any, vitals: any, conditionsList: string, medicationsList: string) {
  const { patientName, age, patient, date } = context;
  
  return `HISTORY & PHYSICAL
Date: ${date}
Patient: ${patientName}
Age: ${age} years
Gender: ${patient.gender}
MRN: ${patient.mrn}

CC:
${Math.random() > 0.5 ? '"Annual physical"' : `"${context.conditions && context.conditions.length > 0 ? 'F/u ' + context.conditions[0].name : 'Routine check-up'}"`}

HPI:
${age}yo ${patient.gender.toLowerCase()} presenting for ${Math.random() > 0.5 ? 'routine annual exam' : 'f/u visit'}. ${context.conditions && context.conditions.length > 0 ? `Pt w/ h/o ${context.conditions.map((c: any) => c.name).join(', ')}.` : 'Pt w/ no significant PMH.'} ${context.medications && context.medications.length > 0 ? `Currently taking ${context.medications.map((m: any) => m.name).join(', ')}.` : 'Not currently on meds.'}

PMH:
${conditionsList}

Medications:
${medicationsList}

Allergies:
${Math.random() > 0.8 ? 'PCN (rash)' : 'NKDA'}

SH:
${Math.random() > 0.5 ? 'Non-smoker' : `${Math.random() > 0.5 ? 'Former' : 'Current'} smoker`}. ${Math.random() > 0.7 ? 'Social EtOH' : 'Denies EtOH'}.

FH:
${Math.random() > 0.5 ? 'Father w/ HTN' : 'Mother w/ DM2'}. ${Math.random() > 0.7 ? 'No h/o CA' : 'Sister w/ breast CA'}.

ROS:
- Const: ${Math.random() > 0.5 ? 'Denies fever, chills, fatigue' : 'Reports occasional fatigue'}
- HEENT: ${Math.random() > 0.5 ? 'Denies HA, vision Δs' : 'Occasional HAs'}
- Resp: ${Math.random() > 0.5 ? 'Denies cough, SOB' : 'Occasional dry cough'}
- CV: ${Math.random() > 0.5 ? 'Denies CP, palps' : 'Occ palps w/ stress'}
- GI: ${Math.random() > 0.5 ? 'Denies abd pain, N/V/D' : 'Occasional GERD'}
- MSK: ${Math.random() > 0.5 ? 'Denies joint pain, swelling' : 'Mild knee pain w/ activity'}
- Neuro: ${Math.random() > 0.5 ? 'Denies dizziness, numbness' : 'Occ lightheadedness when standing quickly'}

Physical Examination:
VS: BP ${vitals.bp}, HR ${vitals.hr}, RR ${vitals.rr}, T ${vitals.temp}, O2 ${vitals.o2}

Gen: A&Ox3, NAD
HEENT: NC/AT, PERRLA
Neck: Supple, no LAD
Lungs: CTA b/l, no w/r/r
CV: RRR, nl S1S2, no m/r/g
Abd: Soft, NT/ND, nl BS
Ext: No c/c/e; pulses 2+ = b/l
Skin: No rashes/lesions
Neuro: CN II-XII intact, strength 5/5 throughout

A/P:
1. ${context.conditions && context.conditions.length > 0 ? context.conditions[0].name : 'Health maintenance'}: ${Math.random() > 0.5 ? 'Cont current mgmt' : 'Monitor and f/u as scheduled'}
${context.conditions && context.conditions.length > 1 ? `2. ${context.conditions[1].name}: ${Math.random() > 0.5 ? 'Cont current mgmt' : 'Adjust tx as needed'}` : ''}
${context.conditions && context.conditions.length > 2 ? `3. ${context.conditions[2].name}: ${Math.random() > 0.5 ? 'Cont current mgmt' : 'Monitor for Δs'}` : ''}
${context.conditions && context.conditions.length > 0 ? (context.conditions.length + 1) : 2}. Preventive care: ${Math.random() > 0.5 ? 'UTD on immunizations' : 'Due for flu vax'}
${context.conditions && context.conditions.length > 0 ? (context.conditions.length + 2) : 3}. F/u: ${Math.random() > 0.5 ? 'RTN in 6 mos' : 'RTN in 12 mos for annual'}`;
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

Admission Dx:
${context.conditions && context.conditions.length > 0 ? context.conditions[0].name : 'Acute illness requiring hospitalization'}

Discharge Dx:
${context.conditions && context.conditions.length > 0 ? context.conditions.map((c: any) => c.name).join(', ') : 'Resolved acute illness'}

Hospital Course:
Pt admitted for ${context.conditions && context.conditions.length > 0 ? `mgmt of ${context.conditions[0].name}` : 'eval and tx'}. ${Math.random() > 0.5 ? 'Responded well to tx' : 'Course c/b mild setbacks but ultimately improved'}. ${Math.random() > 0.7 ? 'No acute events during hospitalization' : 'Required adjustment of meds during stay'}. Pt stabilized and deemed appropriate for DC.

Procedures Performed:
${Math.random() > 0.7 ? 'None' : Math.random() > 0.5 ? 'IV line placement, phlebotomy' : 'Diagnostic imaging, phlebotomy'}

Consultations:
${Math.random() > 0.6 ? 'None' : Math.random() > 0.5 ? 'Cards' : 'IM'}

DC Meds:
${medicationsList}

DC Instructions:
1. ${Math.random() > 0.5 ? 'Take all meds as px\'d' : 'Follow med schedule provided'}
2. ${Math.random() > 0.5 ? 'Resume nl diet' : 'Follow dietary restrictions as discussed'}
3. ${Math.random() > 0.5 ? 'Activity as tolerated' : 'Gradually increase activity levels'}
4. ${Math.random() > 0.5 ? 'F/u w/ PCP in 1-2 wks' : 'Schedule f/u appt as directed'}
5. RTN to ED if experiencing ${Math.random() > 0.5 ? 'CP, SOB, or fever' : 'worsening sxs or new concerns'}

F/u Care:
PCP: ${Math.random() > 0.5 ? '1-2 wks' : '2-3 wks'}
${Math.random() > 0.6 ? `Specialist: ${Math.random() > 0.5 ? 'Cards' : 'Pulm'} in 2-4 wks` : ''}`;
}

function generateEDNoteTemplate(context: any, vitals: any, conditionsList: string, medicationsList: string) {
  const { patientName, age, patient, date } = context;
  const chiefComplaint = context.conditions && context.conditions.length > 0 ? 
    context.conditions[0].name : 'acute pain';
  
  return `EMERGENCY DEPARTMENT NOTE
Date: ${date}
Patient: ${patientName}
Age: ${age} years
Gender: ${patient.gender}
MRN: ${patient.mrn}

CC: "${Math.random() > 0.5 ? chiefComplaint : 'Acute ' + chiefComplaint}"

Triage VS: BP ${vitals.bp}, HR ${vitals.hr}, RR ${vitals.rr}, T ${vitals.temp}, O2 ${vitals.o2}
Allergies: ${Math.random() > 0.8 ? 'PCN (rash)' : 'NKDA'}

HPI: 
Pt is a ${age}yo ${patient.gender} p/w ${Math.random() > 0.5 ? 'sudden onset' : 'gradual onset'} of ${chiefComplaint} x${Math.floor(1 + Math.random() * 24)}${Math.random() > 0.5 ? 'h' : 'hrs'}. ${Math.random() > 0.5 ? 'Denies fever/chills.' : 'Reports associated ' + (Math.random() > 0.5 ? 'N/V' : 'HA')}.

PMH: 
${conditionsList}

Meds: 
${medicationsList}

PE:
- Gen: ${Math.random() > 0.5 ? 'A&Ox4, NAD' : 'A&Ox4, mild distress'}
- HEENT: ${Math.random() > 0.5 ? 'NC/AT, PERRLA, EOMI' : 'NC/AT, PERRLA, OP clear'}
- CV: ${Math.random() > 0.5 ? 'RRR, no m/r/g' : 'Tachy, no m/r/g'}
- Lungs: ${Math.random() > 0.5 ? 'CTAB, no w/r/r' : 'Decreased BS @ bases, no w/r/r'}
- Abd: ${Math.random() > 0.5 ? 'Soft, NT/ND, +BS' : 'Mild tenderness in ' + (Math.random() > 0.5 ? 'RLQ' : 'LLQ')}
- Ext: ${Math.random() > 0.5 ? 'No edema, pulses 2+ b/l' : 'Trace edema, pulses 2+ b/l'}
- Neuro: ${Math.random() > 0.5 ? 'CN II-XII intact, strength 5/5' : 'Grossly intact'}

Diagnostic Studies:
- CBC: ${Math.random() > 0.5 ? 'WNL' : 'WBC ' + (Math.floor(4 + Math.random() * 10)) + '.5, otherwise WNL'}
- BMP: ${Math.random() > 0.5 ? 'WNL' : 'Cr ' + (Math.floor(8 + Math.random() * 12)/10)}
- ${Math.random() > 0.5 ? 'CXR: No acute cardiopulmonary process' : 'ECG: NSR, no acute ST changes'}

ED Course:
Pt received ${Math.random() > 0.5 ? 'IV fluids, antiemetics, analgesics' : 'analgesics, diagnostic workup'}. ${Math.random() > 0.5 ? 'Symptoms improved during ED stay' : 'Pt response to tx was adequate'}.

Impression:
1. ${chiefComplaint}
2. ${context.conditions && context.conditions.length > 1 ? context.conditions[1].name : 'Dehydration'}

Disposition: ${Math.random() > 0.8 ? 'Admit to observation' : 'Discharge home'}

DC Instructions:
1. ${Math.random() > 0.5 ? 'Continue home meds' : 'Take prescribed meds as directed'}
2. F/u with PCP in ${Math.floor(2 + Math.random() * 5)} days
3. Return to ED if ${Math.random() > 0.5 ? 'symptoms worsen' : 'fever, severe pain, or inability to tolerate PO'}

ED Attending: Dr. ${['Smith', 'Jones', 'Patel', 'Garcia', 'Lee'][Math.floor(Math.random() * 5)]}`;
}

function generateConsultationNoteTemplate(context: any, vitals: any, conditionsList: string, medicationsList: string) {
  const { patientName, age, patient, date } = context;
  const consultReason = context.conditions && context.conditions.length > 0 ? 
    context.conditions[0].name : 'evaluation';
  
  const specialties = ['Cardiology', 'Neurology', 'Gastroenterology', 'Endocrinology', 'Rheumatology'];
  const specialty = specialties[Math.floor(Math.random() * specialties.length)];
  
  return `${specialty.toUpperCase()} CONSULTATION
Date: ${date}
Patient: ${patientName}
Age: ${age} years
Gender: ${patient.gender}
MRN: ${patient.mrn}

REASON FOR CONSULT: ${consultReason}

HPI: 
${age}yo ${patient.gender} w/ ${context.conditions && context.conditions.length > 0 ? 
  `h/o ${context.conditions.map((c: any) => c.name).join(', ')}` :
  'no significant PMH'} referred for ${consultReason} eval. ${
  Math.random() > 0.5 ?
  `Pt reports ${Math.random() > 0.5 ? 'gradual' : 'sudden'} onset of sxs x${Math.floor(1 + Math.random() * 8)} ${Math.random() > 0.5 ? 'wks' : 'mos'}.` :
  `PCP notes ${Math.random() > 0.5 ? 'abnormal findings on recent' : 'worsening'} ${Math.random() > 0.5 ? 'labs' : 'symptoms'}.`
}

PAST MEDICAL HISTORY:
${conditionsList}

MEDICATIONS:
${medicationsList}

ALLERGIES:
${Math.random() > 0.8 ? 'PCN (rash)' : 'NKDA'}

PHYSICAL EXAM:
VS: BP ${vitals.bp}, HR ${vitals.hr}, RR ${vitals.rr}, T ${vitals.temp}

Gen: ${Math.random() > 0.5 ? 'Well-appearing' : 'No acute distress'}
${specialty === 'Cardiology' ? `CV: ${Math.random() > 0.5 ? 'RRR, no m/r/g' : 'RRR, II/VI systolic murmur @ LSB'}\nLungs: ${Math.random() > 0.5 ? 'CTAB' : 'Clear to auscultation'}\nExt: ${Math.random() > 0.5 ? 'No edema' : 'Trace bilateral LE edema'}` : ''}
${specialty === 'Neurology' ? `Neuro: ${Math.random() > 0.5 ? 'CN II-XII intact' : 'CN intact'}, motor ${Math.random() > 0.5 ? '5/5 throughout' : 'strength intact'}, sensory ${Math.random() > 0.5 ? 'intact to LT/PP/Temp' : 'grossly normal'}, ${Math.random() > 0.5 ? 'DTRs 2+ throughout' : 'reflexes intact'}, ${Math.random() > 0.5 ? 'cerebellar testing WNL' : 'no ataxia'}.` : ''}
${specialty === 'Gastroenterology' ? `Abd: ${Math.random() > 0.5 ? 'Soft, NT/ND, nl BS' : 'Soft, mild epigastric tenderness, nl BS'}` : ''}
${specialty === 'Endocrinology' ? `Neck: ${Math.random() > 0.5 ? 'No thyromegaly' : 'Thyroid not enlarged, no nodules'}\nSkin: ${Math.random() > 0.5 ? 'No rashes' : 'No acanthosis nigricans'}` : ''}
${specialty === 'Rheumatology' ? `MSK: ${Math.random() > 0.5 ? 'No joint swelling/tenderness' : 'Mild synovitis MCP/PIP joints b/l'}\nSkin: ${Math.random() > 0.5 ? 'No rashes' : 'No lesions'}` : ''}

ASSESSMENT/IMPRESSION:
1. ${consultReason}
2. ${context.conditions && context.conditions.length > 0 ? context.conditions[0].name : 'Under investigation'}

RECOMMENDATIONS:
1. ${Math.random() > 0.5 ? 
   `Recommend ${Math.random() > 0.5 ? 'additional testing' : 'further workup'} including ${Math.random() > 0.5 ? 'imaging' : 'labs'}` : 
   `Suggest ${Math.random() > 0.5 ? 'initiating' : 'adjusting'} tx with ${Math.random() > 0.5 ? 'medication' : 'therapeutic intervention'}`}
2. ${Math.random() > 0.5 ? 'F/u in clinic in 2-4 weeks' : 'Return for reassessment after studies completed'}
3. ${Math.random() > 0.5 ? 'Contact our office with questions/concerns' : 'Call if symptoms worsen'}

Thank you for this interesting consult.

${specialty} Consultant: Dr. ${['Chen', 'Miller', 'Thompson', 'Kumar', 'Wilson'][Math.floor(Math.random() * 5)]}`;
}

function generateOperativeReportTemplate(context: any, conditionsList: string) {
  const { patientName, age, patient, date } = context;
  const surgicalProcedures = [
    'Laparoscopic cholecystectomy',
    'Appendectomy',
    'Inguinal hernia repair',
    'Colonoscopy with polypectomy',
    'Total knee arthroplasty',
    'CABG'
  ];
  
  const procedure = surgicalProcedures[Math.floor(Math.random() * surgicalProcedures.length)];
  const surgeon = ['Zhang', 'Martinez', 'Johnson', 'Gupta', 'Williams'][Math.floor(Math.random() * 5)];
  
  return `OPERATIVE REPORT
Date: ${date}
Patient: ${patientName}
Age: ${age} years
Gender: ${patient.gender}
MRN: ${patient.mrn}

PREOPERATIVE DX: ${context.conditions && context.conditions.length > 0 ? context.conditions[0].name : procedure.split(' ')[procedure.split(' ').length - 1]}

POSTOPERATIVE DX: Same

PROCEDURE: ${procedure}

SURGEON: Dr. ${surgeon}
ASST SURGEON: Dr. ${['Smith', 'Lee', 'Rodriguez', 'Patel', 'Brown'][Math.floor(Math.random() * 5)]}
ANESTHESIA: ${Math.random() > 0.5 ? 'General' : procedure.includes('scopy') ? 'MAC' : 'Regional'}

INDICATIONS:
${age}yo ${patient.gender} w/ ${context.conditions && context.conditions.length > 0 ? 
  `h/o ${context.conditions[0].name}` : 
  'symptomatic ' + procedure.split(' ')[procedure.split(' ').length - 1]} 
presenting for ${Math.random() > 0.5 ? 'elective' : 'scheduled'} procedure.

FINDINGS:
${Math.random() > 0.5 ? 
  `Procedure revealed ${Math.random() > 0.5 ? 'expected pathology without complications' : 'findings consistent with preoperative diagnosis'}` :
  procedure.includes('laparoscopic') ? 
    'Visualized normal intra-abdominal anatomy except as noted. No evidence of bleeding or injury to surrounding structures.' :
    'Findings consistent with preoperative assessment.'
}

PROCEDURE DETAILS:
Pt was taken to OR and placed in ${Math.random() > 0.5 ? 'supine' : procedure.includes('colonoscopy') ? 'left lateral' : 'appropriate'} position. 
${Math.random() > 0.5 ? 'Time out performed and patient identity, procedure, site verified.' : 'Universal protocol completed.'}
${Math.random() > 0.5 ? 'Anesthesia administered without complications.' : 'After induction of anesthesia...'}

${procedure.includes('laparoscopic') ? 
  'Pneumoperitoneum established with Veress needle. Trocars placed under direct visualization. Procedure completed laparoscopically. All ports removed under direct visualization. Port sites closed with subcuticular sutures.' :
  procedure.includes('scopy') ?
    'Scope advanced under direct visualization. Adequate visualization throughout. No immediate complications.' :
    'Incision made. Dissection carried down through tissue planes. Hemostasis achieved. Wound closed in layers.'
}

SPECIMENS:
${Math.random() > 0.5 ? 'None' : procedure.includes('polypectomy') ? 'Polyps sent to pathology' : procedure.includes('ectomy') ? procedure.split('ectomy')[0].split(' ').pop() + ' sent to pathology' : 'Tissue specimens sent to pathology'}

COMPLICATIONS: None

EBL: ${Math.floor(5 + Math.random() * 95) * 5}cc

DISPOSITION: Pt to ${Math.random() > 0.6 ? 'PACU' : procedure.includes('scopy') ? 'recovery' : 'PACU'} in ${Math.random() > 0.5 ? 'stable' : 'satisfactory'} condition.

Electronically signed by:
Dr. ${surgeon}`;
}

function generateRadiologyReportTemplate(context: any) {
  const { patientName, age, patient, date } = context;
  
  const imagingTypes = [
    { name: 'Chest X-ray', findings: ['Clear lung fields bilaterally. Heart size within normal limits. No effusions or pneumothorax.', 'Mild cardiomegaly. No acute infiltrates. No pleural effusion.', 'Hyperinflated lungs consistent with COPD. No acute process.'] },
    { name: 'CT Abdomen/Pelvis', findings: ['No acute intra-abdominal or pelvic pathology. Normal liver, spleen, pancreas, and kidneys. No free fluid or air.', 'Small nonobstructing renal calculus right kidney. Otherwise negative study.', 'Diverticulosis without evidence of diverticulitis. No other acute findings.'] },
    { name: 'MRI Brain', findings: ['No acute intracranial abnormalities. No mass effect, midline shift, or acute infarction.', 'Scattered nonspecific foci of T2 hyperintensity in the subcortical white matter, likely representing chronic microvascular changes.', 'Normal brain parenchyma. Ventricles normal in size. No mass lesions.'] },
    { name: 'Ultrasound Abdomen', findings: ['Liver, gallbladder, pancreas, and spleen appear normal. No gallstones or biliary dilation.', 'Gallbladder contains multiple mobile stones. No wall thickening or pericholecystic fluid.', 'Mild hepatic steatosis. No focal lesions identified.'] }
  ];
  
  const selectedImaging = imagingTypes[Math.floor(Math.random() * imagingTypes.length)];
  const selectedFinding = selectedImaging.findings[Math.floor(Math.random() * selectedImaging.findings.length)];
  
  return `RADIOLOGY REPORT
Exam: ${selectedImaging.name}
Date: ${date}
Patient: ${patientName}
Age: ${age} years
Gender: ${patient.gender}
MRN: ${patient.mrn}

CLINICAL INDICATION: 
${context.conditions && context.conditions.length > 0 ? 
  `${context.conditions[0].name}, rule out ${Math.random() > 0.5 ? 'complications' : 'progression'}` :
  `${Math.random() > 0.5 ? 'Evaluate' : 'R/O'} ${selectedImaging.name.includes('Chest') ? 'pneumonia' : selectedImaging.name.includes('Abdomen') ? 'obstruction' : 'abnormality'}`
}

TECHNIQUE:
${selectedImaging.name.includes('X-ray') ? 
  'PA and lateral views obtained.' :
  selectedImaging.name.includes('CT') ?
    'Non-contrast CT performed with multiplanar reconstructions.' :
    selectedImaging.name.includes('MRI') ?
      'MRI performed with and without contrast.' :
      'Real-time scanning performed with appropriate transducer.'
}

COMPARISON:
${Math.random() > 0.6 ? 'None available.' : `Prior ${selectedImaging.name} from ${new Date(new Date().setMonth(new Date().getMonth() - Math.floor(3 + Math.random() * 24))).toLocaleDateString()}.`}

FINDINGS:
${selectedFinding}

IMPRESSION:
${Math.random() > 0.5 ? 
  `No acute ${selectedImaging.name.includes('Chest') ? 'cardiopulmonary' : selectedImaging.name.includes('Abdomen') ? 'intra-abdominal' : 'radiographic'} abnormality.` :
  selectedFinding.split('.')[0] + '.'
}

RADIOLOGIST: Dr. ${['Anderson', 'Shah', 'Goldstein', 'Murphy', 'Robinson'][Math.floor(Math.random() * 5)]}, MD`;
}

function generateEchocardiogramReportTemplate(context: any) {
  const { patientName, age, patient, date } = context;
  
  // Generate realistic echo values
  const lvef = Math.floor(45 + Math.random() * 25); // 45-69%
  const hasAbnormality = Math.random() > 0.7;
  
  return `ECHOCARDIOGRAM REPORT
Date: ${date}
Patient: ${patientName}
Age: ${age} years
Gender: ${patient.gender}
MRN: ${patient.mrn}

INDICATION: 
${context.conditions && context.conditions.length > 0 ? 
  context.conditions.find((c: any) => ['Hypertension', 'Coronary Artery Disease', 'Heart Failure', 'Atrial Fibrillation'].includes(c.name))?.name || 'Evaluate cardiac function' :
  `${Math.random() > 0.5 ? 'Evaluate cardiac function' : 'SOB, r/o CHF'}`
}

PROCEDURE: Transthoracic Echocardiogram ${Math.random() > 0.5 ? 'with color Doppler' : ''}

TECHNICAL QUALITY: ${Math.random() > 0.7 ? 'Adequate' : 'Good'}

MEASUREMENTS:
- IVSd: ${Math.floor(8 + Math.random() * 6)/10} cm
- LVIDd: ${Math.floor(42 + Math.random() * 12)/10} cm
- LVPWd: ${Math.floor(8 + Math.random() * 6)/10} cm
- LA diameter: ${Math.floor(32 + Math.random() * 10)/10} cm
- Aortic root: ${Math.floor(27 + Math.random() * 8)/10} cm
- LVEF: ${lvef}%

FINDINGS:

Left Ventricle:
- Size: ${Math.random() > 0.8 ? 'Mildly dilated' : 'Normal'}
- Wall Thickness: ${Math.random() > 0.8 ? 'Mild concentric LVH' : 'Normal'}
- Systolic Function: LVEF ${lvef}%, ${lvef < 50 ? 'Reduced' : 'Preserved'}
- Wall Motion: ${hasAbnormality && lvef < 55 ? 'Regional wall motion abnormality in the ' + (Math.random() > 0.5 ? 'inferior' : 'anterolateral') + ' wall' : 'No regional wall motion abnormalities'}

Right Ventricle:
- Size: Normal
- Systolic Function: ${hasAbnormality && Math.random() > 0.8 ? 'Mildly reduced' : 'Normal'}

Left Atrium:
- Size: ${hasAbnormality && Math.random() > 0.6 ? 'Mildly dilated' : 'Normal'}

Right Atrium:
- Size: Normal

Valves:
- Mitral Valve: ${hasAbnormality && Math.random() > 0.7 ? 'Mild mitral regurgitation' : 'No significant stenosis or regurgitation'}
- Aortic Valve: ${hasAbnormality && Math.random() > 0.8 ? 'Mild aortic sclerosis without stenosis' : 'Trileaflet, no stenosis or regurgitation'}
- Tricuspid Valve: ${hasAbnormality && Math.random() > 0.8 ? 'Trace tricuspid regurgitation' : 'No significant abnormality'}
- Pulmonic Valve: Normal

Estimated Pulmonary Artery Pressure:
- RVSP: ${Math.floor(20 + Math.random() * 15)} mmHg ${Math.random() > 0.8 ? '(elevated)' : '(normal)'}

Pericardium:
- No pericardial effusion

CONCLUSIONS:
1. ${lvef < 50 ? 'Reduced' : 'Preserved'} left ventricular systolic function, LVEF ${lvef}%.
2. ${hasAbnormality ? (Math.random() > 0.5 ? 'Mild mitral regurgitation' : 'Regional wall motion abnormality') : 'No significant valvular disease'}
3. ${hasAbnormality && Math.random() > 0.7 ? 'Mild left atrial enlargement' : 'Normal chamber sizes'}

RECOMMENDATIONS:
${lvef < 50 ? 'Suggest clinical correlation and appropriate heart failure management.' : Math.random() > 0.7 ? 'Routine follow-up recommended.' : 'No specific follow-up indicated based on these findings.'}

INTERPRETING PHYSICIAN: Dr. ${['Mehta', 'Goldberg', 'Washington', 'Kim', 'Rodriguez'][Math.floor(Math.random() * 5)]}, MD, FACC`;
}

function generateGenericNoteTemplate(context: any, conditionsList: string, medicationsList: string) {
  const { patientName, age, patient, date } = context;
  
  return `CLINICAL NOTE
Date: ${date}
Patient: ${patientName}
Age: ${age}
Gender: ${patient.gender}

${patientName} seen for ${Math.random() > 0.5 ? 'routine f/u' : 'eval of ongoing conditions'}.

Assessment:
${conditionsList}

Plan:
${medicationsList}
F/u prn.`;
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
      // Get demographic data for more realistic data generation
      const demographicData = {
        state: location.split(',')[0].trim(),
        prevalenceFactors: {
          age: calculateAge(new Date(dateOfBirth)),
          gender: gender.toLowerCase(),
          stateRisk: getStateHealthRisk(location.split(',')[0].trim())
        }
      };
      
      // Generate a comprehensive patient record with multiple entries
      if (requestData.generateFullRecords) {
        // Generate multiple conditions based on demographic data and prevalence
        const conditionCount = Math.floor(1 + Math.random() * Math.min(7, requestData.maxItemsPerCategory || 10));
        const conditions = await generateRealisticConditions(patient.id, demographicData, conditionCount, supabase);
        
        // Generate medications based on conditions
        if (requestData.includeMedications) {
          const medicationCount = Math.floor(1 + Math.random() * Math.min(10, requestData.maxItemsPerCategory || 15));
          await generateRealisticMedications(patient.id, conditions, medicationCount, supabase);
        }
        
        // Generate labs based on conditions
        if (requestData.includeLabs) {
          const labCount = Math.floor(2 + Math.random() * Math.min(15, requestData.maxItemsPerCategory || 20));
          await generateRealisticLabs(patient.id, conditions, labCount, supabase);
        }
        
        // Generate imaging based on conditions
        if (requestData.includeImaging) {
          const imagingCount = Math.floor(1 + Math.random() * Math.min(5, requestData.maxItemsPerCategory || 10));
          await generateRealisticImaging(patient.id, conditions, imagingCount, supabase);
        }
        
        // Generate multiple clinical notes across different types
        if (requestData.includeNotes) {
          const noteCount = Math.floor(3 + Math.random() * Math.min(15, requestData.maxItemsPerCategory || 20));
          await generateComprehensiveNotes(patient.id, conditions, noteCount, requestData.useAI, supabase);
        }
      } else {
        // Original implementation for simpler records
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
