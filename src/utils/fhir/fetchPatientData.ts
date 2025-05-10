
import { supabase } from "@/integrations/supabase/client";

/**
 * Fetches patient data from Supabase
 */
export const fetchPatientData = async (patientId?: string) => {
  if (!patientId) {
    throw new Error("Cannot fetch patient data: Missing patient ID");
  }

  const { data: patient, error: patientError } = await supabase
    .from('patients')
    .select('*')
    .eq('id', patientId)
    .single();

  if (patientError) throw new Error(`Failed to fetch patient: ${patientError.message}`);
  if (!patient) throw new Error('Patient not found');

  return patient;
};

/**
 * Fetches patient-related resources based on options
 */
export const fetchPatientResources = async (
  patientId: string,
  options: {
    includeConditions: boolean;
    includeMedications: boolean;
    includeLabs: boolean;
    includeImaging: boolean;
    includeNotes: boolean;
  }
) => {
  const { 
    includeConditions, 
    includeMedications, 
    includeLabs, 
    includeImaging, 
    includeNotes 
  } = options;

  let conditions: any[] = [];
  let medications: any[] = [];
  let labs: any[] = [];
  let imaging: any[] = [];
  let notes: any[] = [];

  if (includeConditions) {
    const { data, error } = await supabase
      .from('conditions')
      .select('*')
      .eq('patient_id', patientId);
    
    if (!error) conditions = data || [];
  }

  if (includeMedications) {
    const { data, error } = await supabase
      .from('medications')
      .select('*')
      .eq('patient_id', patientId);
    
    if (!error) medications = data || [];
  }

  if (includeLabs) {
    const { data, error } = await supabase
      .from('labs')
      .select('*')
      .eq('patient_id', patientId);
    
    if (!error) labs = data || [];
  }

  if (includeImaging) {
    const { data, error } = await supabase
      .from('imaging')
      .select('*')
      .eq('patient_id', patientId);
    
    if (!error) imaging = data || [];
  }

  if (includeNotes) {
    const { data, error } = await supabase
      .from('medical_notes')
      .select('*')
      .eq('patient_id', patientId);
    
    if (!error) notes = data || [];
  }

  return {
    conditions,
    medications,
    labs,
    imaging,
    notes
  };
};
