
import { calculateAge } from "../utils.ts";

/**
 * Service responsible for preparing the data for note generation
 */
export function preparePatientContext(patient: any, conditions: any[], medications: any[], labs: any[], noteType: string, template: any) {
  const fullName = `${patient.first_name} ${patient.last_name}`;
  const dateOfBirth = patient.date_of_birth;
  const age = calculateAge(dateOfBirth);
  const gender = patient.gender === "M" ? "Male" : patient.gender === "F" ? "Female" : patient.gender;

  // Format conditions, medications and labs for the prompt
  const conditionsList = conditions.length > 0 ? conditions.map(c => c.name).join(", ") : "None documented";
  const medicationsList = medications.length > 0 ? medications.map(m => `${m.name} ${m.dosage} ${m.frequency}`).join(", ") : "None documented";
  const labsList = labs.length > 0 ? labs.map(l => `${l.test_name}: ${l.result}`).join(", ") : "None documented";

  return {
    patient_name: fullName,
    mrn: patient.mrn,
    gender,
    age,
    date_of_birth: dateOfBirth,
    conditions: conditionsList,
    medications: medicationsList,
    lab_results: labsList,
    note_type: noteType,
    template_type: template ? template.name : null,
    fullName,  // Added for use in other places
    conditionsList,  // Added for use in other places
    medicationsList,  // Added for use in other places
    labsList  // Added for use in other places
  };
}

/**
 * Create a title for the note
 */
export function createNoteTitle(noteType: string) {
  const today = new Date();
  const formattedDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  return `${noteType} - ${formattedDate}`;
}
