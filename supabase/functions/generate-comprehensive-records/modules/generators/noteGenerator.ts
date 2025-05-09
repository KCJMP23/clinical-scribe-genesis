
/**
 * Generate clinical notes for a patient
 */
import { PatientRecord, DataSource } from "../../types/patient.ts";
import { 
  determineEarliestRecordDate, 
  calculateAge, 
  getPronouns 
} from "./noteUtils.ts";
import { 
  selectNoteType,
  NOTE_TYPE_WEIGHTS
} from "./noteTypes.ts";
import { generateNoteByType } from "./noteContent.ts";

export async function generateNotes(supabase: any, patient: PatientRecord, count: number, dataSource: DataSource) {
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

  // Determine the earliest date in the patient's timeline
  const earliestDate = determineEarliestRecordDate(conditions);
  
  // Current date for end of timeline
  const currentDate = new Date();
  
  // Total time range in days
  const totalTimeRangeInDays = Math.floor((currentDate.getTime() - earliestDate.getTime()) / (1000 * 60 * 60 * 24));
  
  // Calculate longitudinal visit pattern
  const patientAge = calculateAge(new Date(patient.date_of_birth), new Date());
  
  // Calculate visit frequency - default to 3-4 visits per year, with randomization
  const visitsPerYear = 3 + Math.random();
  
  // Total expected visits over the time period
  const expectedTotalVisits = Math.ceil((totalTimeRangeInDays / 365) * visitsPerYear);
  
  // Adjust note count to be realistic
  const adjustedNoteCount = Math.min(count, Math.max(10, Math.min(250, expectedTotalVisits)));
  
  // Create array of possible visit dates distributed over the time range
  const visitDates = generateVisitDates(earliestDate, totalTimeRangeInDays, adjustedNoteCount);
  
  // Generate notes for each visit date
  await createPatientNotes(supabase, patient, visitDates, adjustedNoteCount, conditions, medications);
}

/**
 * Generate a series of realistic visit dates
 */
function generateVisitDates(earliestDate: Date, totalTimeRangeInDays: number, noteCount: number): Date[] {
  const visitDates: Date[] = [];
  
  for (let i = 0; i < noteCount; i++) {
    const dayOffset = Math.floor((totalTimeRangeInDays / noteCount) * i) +
                      Math.floor(Math.random() * (totalTimeRangeInDays / noteCount * 0.5));
    const visitDate = new Date(earliestDate);
    visitDate.setDate(earliestDate.getDate() + dayOffset);
    visitDates.push(visitDate);
  }
  
  // Sort visit dates in chronological order
  return visitDates.sort((a, b) => a.getTime() - b.getTime());
}

/**
 * Create notes in the database for each visit date
 */
async function createPatientNotes(
  supabase: any, 
  patient: PatientRecord, 
  visitDates: Date[], 
  maxNotes: number,
  conditions: any[] | null,
  medications: any[] | null
) {
  for (let i = 0; i < visitDates.length && i < maxNotes; i++) {
    const visitDate = visitDates[i];
    const noteType = selectNoteType();
    const formattedDate = visitDate.toISOString().split('T')[0];
    
    const { error } = await supabase
      .from("medical_notes")
      .insert({
        patient_id: patient.id,
        type: noteType,
        title: `${noteType} - ${formattedDate}`,
        content: generateNoteByType(noteType, visitDate, patient, conditions, medications),
        created_at: visitDate.toISOString(),
        updated_at: visitDate.toISOString()
      });

    if (error) console.error(`Error creating note: ${error.message}`);
  }
}
