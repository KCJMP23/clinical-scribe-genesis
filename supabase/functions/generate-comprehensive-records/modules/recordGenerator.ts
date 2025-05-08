
import { PatientRecord, DataSource, EnhancedData } from "../types/patient.ts";
import { generateConditions } from "./generators/conditionGenerator.ts";
import { generateMedications } from "./generators/medicationGenerator.ts";
import { generateLabs } from "./generators/labGenerator.ts";
import { generateImaging } from "./generators/imagingGenerator.ts";
import { generateNotes } from "./generators/noteGenerator.ts";

/**
 * Generate comprehensive patient records
 */
export async function generateEnhancedRecords(
  supabase: any,
  patient: PatientRecord,
  recordRichness: number,
  dataSource: DataSource
): Promise<EnhancedData> {
  const patientId = patient.id;
  const patientName = `${patient.first_name} ${patient.last_name}`;
  const patientDOB = new Date(patient.date_of_birth);
  const patientGender = patient.gender;
  const patientAge = Math.floor((new Date().getTime() - patientDOB.getTime()) / (365.25 * 24 * 60 * 60 * 1000));

  console.log(`Generating enhanced records for ${patientName}, Age: ${patientAge}, Gender: ${patientGender}`);
  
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
