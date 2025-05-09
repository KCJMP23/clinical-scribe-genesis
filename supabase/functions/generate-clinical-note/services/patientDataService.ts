
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.23.0";
import { DataFetchError } from "../utils.ts";

/**
 * Service responsible for fetching patient data from Supabase
 */
export async function fetchPatientDetails(supabase: any, patientId: string) {
  console.log(`Fetching patient data for ID: ${patientId}`);
  const { data: patient, error: patientError } = await supabase
    .from('patients')
    .select('*')
    .eq('id', patientId)
    .single();

  if (patientError) {
    console.error('Error fetching patient:', patientError);
    throw new DataFetchError(`Error fetching patient: ${patientError.message}`);
  }

  return patient;
}

/**
 * Fetch patient-related data in parallel (conditions, medications, labs)
 */
export async function fetchPatientRelatedData(supabase: any, patientId: string) {
  console.log(`Starting parallel data fetching for patient ID: ${patientId}`);
  const [conditionsResult, medicationsResult, labsResult] = await Promise.all([
    supabase.from('conditions').select('*').eq('patient_id', patientId),
    supabase.from('medications').select('*').eq('patient_id', patientId),
    supabase.from('labs').select('*').eq('patient_id', patientId)
  ]);

  // Process conditions
  let conditions = [];
  if (conditionsResult.error) {
    console.error('Error fetching conditions:', conditionsResult.error);
    // Non-blocking error, continue with empty conditions
  } else {
    conditions = conditionsResult.data || [];
  }
  
  // Process medications
  let medications = [];
  if (medicationsResult.error) {
    console.error('Error fetching medications:', medicationsResult.error);
    // Non-blocking error, continue with empty medications
  } else {
    medications = medicationsResult.data || [];
  }
  
  // Process labs
  let labs = [];
  if (labsResult.error) {
    console.error('Error fetching lab results:', labsResult.error);
    // Non-blocking error, continue with empty labs
  } else {
    labs = labsResult.data || [];
  }

  return { conditions, medications, labs };
}

/**
 * Save the generated note to the database
 */
export async function saveNoteToDatabase(supabase: any, patientId: string, noteType: string, title: string, content: string) {
  console.log("Saving note to database...");
  const { data: noteData, error: noteError } = await supabase
    .from('medical_notes')
    .insert([
      {
        patient_id: patientId,
        type: noteType,
        title: title,
        content: content
      }
    ])
    .select();

  if (noteError) {
    console.error('Error saving note:', noteError);
    throw new DataFetchError(`Error saving note: ${noteError.message}`);
  }

  console.log("Note saved successfully!");
  return noteData[0];
}
