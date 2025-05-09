import { PatientRecord, DataSource, EnhancedData, RegionalHealthStatistics } from "../types/patient.ts";
import { generateConditions } from "./generators/conditionGenerator.ts";
import { generateMedications } from "./generators/medicationGenerator.ts";
import { generateLabs } from "./generators/labGenerator.ts";
import { generateImaging } from "./generators/imagingGenerator.ts";
import { generateNotes } from "./generators/noteGenerator.ts";

// State region mapping for health statistics
const stateRegionMap: Record<string, string> = {
  "Alabama": "South",
  "Alaska": "West",
  "Arizona": "West",
  "Arkansas": "South",
  "California": "West",
  "Colorado": "West",
  "Connecticut": "Northeast",
  "Delaware": "South",
  "Florida": "South",
  "Georgia": "South",
  "Hawaii": "West",
  "Idaho": "West",
  "Illinois": "Midwest",
  "Indiana": "Midwest",
  "Iowa": "Midwest",
  "Kansas": "Midwest",
  "Kentucky": "South",
  "Louisiana": "South",
  "Maine": "Northeast",
  "Maryland": "South",
  "Massachusetts": "Northeast",
  "Michigan": "Midwest",
  "Minnesota": "Midwest",
  "Mississippi": "South",
  "Missouri": "Midwest",
  "Montana": "West",
  "Nebraska": "Midwest",
  "Nevada": "West",
  "New Hampshire": "Northeast",
  "New Jersey": "Northeast",
  "New Mexico": "West",
  "New York": "Northeast",
  "North Carolina": "South",
  "North Dakota": "Midwest",
  "Ohio": "Midwest",
  "Oklahoma": "South",
  "Oregon": "West",
  "Pennsylvania": "Northeast",
  "Rhode Island": "Northeast",
  "South Carolina": "South",
  "South Dakota": "Midwest",
  "Tennessee": "South",
  "Texas": "South",
  "Utah": "West",
  "Vermont": "Northeast",
  "Virginia": "South",
  "Washington": "West",
  "West Virginia": "South",
  "Wisconsin": "Midwest",
  "Wyoming": "West"
};

// Regional health statistics for simulation
const regionalHealthData: Record<string, RegionalHealthStatistics> = {
  "Northeast": {
    heartDiseasePrevalence: 152.4,
    cancerPrevalence: 155.8,
    diabetesPrevalence: 9.8,
    hypertensionPrevalence: 30.2,
    obesityRate: 28.9,
    region: "Northeast"
  },
  "Midwest": {
    heartDiseasePrevalence: 168.7,
    cancerPrevalence: 160.2,
    diabetesPrevalence: 10.4,
    hypertensionPrevalence: 33.1,
    obesityRate: 33.7,
    region: "Midwest"
  },
  "South": {
    heartDiseasePrevalence: 183.5,
    cancerPrevalence: 159.7,
    diabetesPrevalence: 12.8,
    hypertensionPrevalence: 37.6,
    obesityRate: 36.3,
    region: "South"
  },
  "West": {
    heartDiseasePrevalence: 146.8,
    cancerPrevalence: 146.2,
    diabetesPrevalence: 9.1,
    hypertensionPrevalence: 29.3,
    obesityRate: 27.4,
    region: "West"
  },
  // Default is national average
  "Default": {
    heartDiseasePrevalence: 163.5,
    cancerPrevalence: 152.4,
    diabetesPrevalence: 10.5,
    hypertensionPrevalence: 32.3,
    obesityRate: 31.9,
  }
};

// State-specific health data for certain states
const stateHealthData: Record<string, RegionalHealthStatistics> = {
  "Florida": {
    heartDiseasePrevalence: 152.7,
    cancerPrevalence: 154.8,
    diabetesPrevalence: 10.5,
    hypertensionPrevalence: 34.6,
    obesityRate: 30.7
  },
  "California": {
    heartDiseasePrevalence: 144.8,
    cancerPrevalence: 142.5,
    diabetesPrevalence: 9.8,
    hypertensionPrevalence: 28.4,
    obesityRate: 25.8
  },
  "New York": {
    heartDiseasePrevalence: 177.3,
    cancerPrevalence: 151.8,
    diabetesPrevalence: 10.5,
    hypertensionPrevalence: 30.1,
    obesityRate: 27.6
  },
  "Texas": {
    heartDiseasePrevalence: 169.2,
    cancerPrevalence: 149.8,
    diabetesPrevalence: 12.3,
    hypertensionPrevalence: 32.5,
    obesityRate: 34.8
  },
  "Massachusetts": {
    heartDiseasePrevalence: 137.2,
    cancerPrevalence: 156.9,
    diabetesPrevalence: 8.9,
    hypertensionPrevalence: 29.6,
    obesityRate: 25.7
  },
};

/**
 * Get health statistics based on location
 */
function getHealthStatistics(location: string, useRealWorldStats: boolean): RegionalHealthStatistics {
  if (!useRealWorldStats) {
    return regionalHealthData["Default"]; // Use national averages if not using real-world stats
  }
  
  // Check if we have state-specific data
  if (location in stateHealthData) {
    return stateHealthData[location];
  }
  
  // Otherwise use regional data
  const region = stateRegionMap[location] || "Default";
  return regionalHealthData[region] || regionalHealthData["Default"];
}

/**
 * Generate comprehensive patient records
 */
export async function generateEnhancedRecords(
  supabase: any,
  patient: PatientRecord,
  recordRichness: number,
  dataSource: DataSource,
  useRealWorldStats = true,
  location = "Massachusetts"
): Promise<EnhancedData> {
  const patientId = patient.id;
  const patientName = `${patient.first_name} ${patient.last_name}`;
  const patientDOB = new Date(patient.date_of_birth);
  const patientGender = patient.gender;
  const patientAge = Math.floor((new Date().getTime() - patientDOB.getTime()) / (365.25 * 24 * 60 * 60 * 1000));

  console.log(`Generating enhanced records for ${patientName}, Age: ${patientAge}, Gender: ${patientGender}, Location: ${location}`);
  
  // Get regional health statistics
  const healthStats = getHealthStatistics(location, useRealWorldStats);
  console.log(`Using health statistics for ${healthStats.region || location}: Diabetes ${healthStats.diabetesPrevalence}%, Obesity ${healthStats.obesityRate}%`);
  
  // Track what we add to the patient record
  const addedData: EnhancedData = {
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

  // Generate conditions based on patient demographics and regional health statistics
  await generateConditions(supabase, patient, conditionsCount, dataSource, useRealWorldStats, healthStats);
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
  await generateNotes(supabase, patient, notesCount, dataSource, location);
  addedData.notes = notesCount;

  return addedData;
}
