// Update the imports in the file
import { PatientRecord, DataSource } from "../../types/patient.ts";
import { 
  applyMedicalShorthand, 
  generateVitalSigns, 
  formatMedications, 
  formatClinicalSection, 
  generateTelegraphicStatement 
} from "../../../../../src/utils/medical-abbreviations.ts";

/**
 * Generate clinical notes for a patient
 */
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
  const generateNoteContent = (noteType: string, date: Date): string => {
    return generateNoteByType(noteType, date, patient, conditions, medications);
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

/**
 * Generate note content based on type, patient, and date
 */
function generateNoteByType(
  noteType: string, 
  date: Date, 
  patient: PatientRecord, 
  conditions: any[] | null, 
  medications: any[] | null
): string {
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
      return generateSOAPNote(patientName, patient.mrn, ageDuringVisit, gender, pronouns, activeConditions, activeMeds, date);
    
    case "H&P":
      return generateHPNote(patientName, patient.mrn, ageDuringVisit, gender, activeConditions, activeMeds, date);
    
    case "Progress Note":
      return generateProgressNote(patientName, patientDOB, ageDuringVisit, gender, pronouns, activeConditions, activeMeds, date);
    
    case "Discharge Summary":
      return generateDischargeSummary(patientName, patient.mrn, patientDOB, ageDuringVisit, gender, pronouns, activeConditions, activeMeds, date);
    
    case "Consultation":
      return generateConsultationNote(patientName, patient.mrn, ageDuringVisit, gender, activeConditions, activeMeds, date);
    
    default:
      return "Clinical note content";
  }
}

/**
 * Generate SOAP Note content
 */
function generateSOAPNote(
  patientName: string,
  mrn: string,
  age: number,
  gender: string,
  pronouns: { subj: string, obj: string, poss: string },
  conditions: any[],
  medications: any[],
  date: Date
): string {
  return `SOAP NOTE\nDATE OF SERVICE: ${date.toISOString().split('T')[0]}\nPATIENT: ${patientName}, ${age}yo ${gender}\nMRN: ${mrn}\n\nSUBJECTIVE:\nPatient presents for follow-up of ${conditions.length > 0 ? conditions.map(c => c.name).join(", ") : "routine care"}. ${pronouns.subj.toUpperCase()} reports feeling ${Math.random() > 0.7 ? "well overall" : "some ongoing symptoms"}. ${conditions.length > 0 ? `${pronouns.subj.toUpperCase()} has been managing ${pronouns.poss} ${conditions[0].name} with ${medications.length > 0 ? medications[0].name : "lifestyle modifications"}.` : ""}\n\nOBJECTIVE:\nVital Signs: BP ${Math.floor(Math.random() * 40 + 110)}/${Math.floor(Math.random() * 20 + 70)}, HR ${Math.floor(Math.random() * 30 + 60)}, RR ${Math.floor(Math.random() * 8 + 12)}, Temp ${(Math.random() * 1.5 + 97).toFixed(1)}°F, SpO2 ${Math.floor(Math.random() * 4 + 96)}%\nGeneral: Alert and oriented, ${Math.random() > 0.5 ? "no acute distress" : "mild discomfort"}\n\nASSESSMENT:\n${conditions.map((c, i) => `${i+1}. ${c.name}, ${c.status}`).join('\n')}\n\nPLAN:\n${conditions.map((c, i) => {
    const relatedMeds = medications.filter(m => m.name.toLowerCase().includes(c.name.toLowerCase().substring(0, 4)) || Math.random() > 0.7);
    return `${i+1}. ${c.name}: ${relatedMeds.length > 0 ? `Continue ${relatedMeds.map(m => m.name).join(", ")}` : "Monitor symptoms"}. Follow up in ${Math.floor(Math.random() * 5 + 1)} months.`;
  }).join('\n')}`;
}

/**
 * Generate H&P Note content
 */
function generateHPNote(
  patientName: string,
  mrn: string,
  age: number,
  gender: string,
  conditions: any[],
  medications: any[],
  date: Date
): string {
  return `HISTORY & PHYSICAL\nDATE: ${date.toISOString().split('T')[0]}\nPATIENT: ${patientName}, ${age}yo ${gender}\nMRN: ${mrn}\n\nCHIEF COMPLAINT:\n${conditions.length > 0 ? `"${conditions[0].name} follow-up"` : `"${Math.random() > 0.5 ? "Annual physical" : "Routine check-up"}"`}\n\nHISTORY OF PRESENT ILLNESS:\nPatient is a ${age}-year-old ${gender} with a history of ${conditions.map(c => c.name).join(", ") || "no significant medical problems"} who presents for ${conditions.length > 0 ? `follow-up of ${conditions[0].name}` : "annual physical examination"}.\n\nPAST MEDICAL HISTORY:\n${conditions.map(c => `- ${c.name}, diagnosed ${new Date(c.onset_date).getFullYear()}`).join('\n') || "No significant past medical history"}\n\nMEDICATIONS:\n${medications.map(m => `- ${m.name} ${m.dosage} ${m.frequency}`).join('\n') || "No active medications"}\n\nPHYSICAL EXAMINATION:\nVital Signs: BP ${Math.floor(Math.random() * 40 + 110)}/${Math.floor(Math.random() * 20 + 70)}, HR ${Math.floor(Math.random() * 30 + 60)}, RR ${Math.floor(Math.random() * 8 + 12)}, Temp ${(Math.random() * 1.5 + 97).toFixed(1)}°F\nGeneral: ${Math.random() > 0.7 ? "Well-appearing, in no acute distress" : "Alert, oriented, mild distress"}\nHEENT: Normocephalic, atraumatic, pupils equal, round, and reactive to light\n\nASSESSMENT & PLAN:\n${conditions.map((c, i) => `${i+1}. ${c.name}: ${c.status === "active" ? "Currently active, " : "Resolved, "}${medications.some(m => m.name.toLowerCase().includes(c.name.toLowerCase().substring(0, 4))) ? `continue current regimen of ${medications.filter(m => m.name.toLowerCase().includes(c.name.toLowerCase().substring(0, 4))).map(m => m.name).join(", ")}` : "monitor symptoms"}`).join('\n')}`;
}

/**
 * Generate Progress Note content
 */
function generateProgressNote(
  patientName: string,
  patientDOB: Date,
  age: number,
  gender: string,
  pronouns: { subj: string, obj: string, poss: string },
  conditions: any[],
  medications: any[],
  date: Date
): string {
  return `PROGRESS NOTE\nDATE OF SERVICE: ${date.toISOString().split('T')[0]}\nPATIENT: ${patientName}\nDOB: ${patientDOB.toISOString().split('T')[0]}\nATTENDING: Dr. ${["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez"][Math.floor(Math.random() * 10)]}\n\nSUBJECTIVE:\nPatient reports ${Math.random() > 0.5 ? "improvement in symptoms" : "ongoing symptoms"} since last visit. ${pronouns.subj.toUpperCase()} rates ${pronouns.poss} pain as ${Math.floor(Math.random() * 5 + 2)}/10. ${pronouns.subj.toUpperCase()} ${Math.random() > 0.5 ? "has been taking medications as prescribed" : "admits to occasionally missing doses"}.\n\nOBJECTIVE:\nVital Signs: ${Math.random() > 0.9 ? "Unstable" : "Stable"}, BP ${Math.floor(Math.random() * 40 + 110)}/${Math.floor(Math.random() * 20 + 70)}, HR ${Math.floor(Math.random() * 30 + 60)}, SpO2 ${Math.floor(Math.random() * 4 + 96)}% on room air\n\nASSESSMENT/PLAN:\n${conditions.map((c, i) => `${i+1}. ${c.name}, ${c.status}: ${Math.random() > 0.6 ? "Stable" : Math.random() > 0.5 ? "Improving" : "Worsening"}. ${medications.some(m => m.name.toLowerCase().includes(c.name.toLowerCase().substring(0, 4))) ? "Continue current medications" : "Consider starting medication therapy"}. Follow up in ${Math.floor(Math.random() * 5 + 1)} months.`).join('\n')}`;
}

/**
 * Generate Discharge Summary content
 */
function generateDischargeSummary(
  patientName: string,
  mrn: string,
  patientDOB: Date,
  age: number,
  gender: string,
  pronouns: { subj: string, obj: string, poss: string },
  conditions: any[],
  medications: any[],
  date: Date
): string {
  return `DISCHARGE SUMMARY\nPATIENT: ${patientName}\nMRN: ${mrn}\nDOB: ${patientDOB.toISOString().split('T')[0]}\nADMIT DATE: ${new Date(date.getTime() - Math.random() * 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]}\nDISCHARGE DATE: ${date.toISOString().split('T')[0]}\nATTENDING PHYSICIAN: Dr. ${["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez"][Math.floor(Math.random() * 10)]}\n\nADMISSION DIAGNOSIS:\n${conditions.length > 0 ? conditions[0].name : "Evaluation of symptoms"}\n\nDISCHARGE DIAGNOSIS:\n${conditions.map(c => c.name).join("\n")}\n\nBRIEF HISTORY:\n${patientName} is a ${age}-year-old ${gender} with a history of ${conditions.map(c => c.name).join(", ") || "no significant medical history"} who presented with ${conditions.length > 0 ? `symptoms related to ${conditions[0].name}` : "nonspecific symptoms requiring evaluation"}.\n\nHOSPITAL COURSE:\nThe patient was admitted for ${conditions.length > 0 ? `management of ${conditions[0].name}` : "diagnostic evaluation"}. During the hospital stay, ${pronouns.subj} received ${medications.length > 0 ? medications.map(m => m.name).join(", ") : "supportive care"}. ${pronouns.subj.toUpperCase()} ${Math.random() > 0.7 ? "improved clinically" : "stabilized"} and is now ready for discharge.\n\nDISCHARGE MEDICATIONS:\n${medications.map(m => `- ${m.name} ${m.dosage} ${m.frequency}`).join('\n') || "No medications prescribed at discharge"}\n\nFOLLOW-UP:\n1. Primary Care: ${Math.floor(Math.random() * 2 + 1)} week(s)\n2. ${conditions.length > 0 ? `${conditions[0].name} follow-up: ${Math.floor(Math.random() * 4 + 2)} weeks` : "No specialty follow-up required"}`;
}

/**
 * Generate Consultation Note content
 */
function generateConsultationNote(
  patientName: string,
  mrn: string,
  age: number,
  gender: string,
  conditions: any[],
  medications: any[],
  date: Date
): string {
  return `CONSULTATION NOTE\nDATE: ${date.toISOString().split('T')[0]}\nPATIENT: ${patientName}, ${age}yo ${gender}\nMRN: ${mrn}\nCONSULTING SERVICE: ${["Cardiology", "Pulmonology", "Gastroenterology", "Neurology", "Endocrinology", "Rheumatology", "Nephrology", "Hematology", "Infectious Disease", "Psychiatry"][Math.floor(Math.random() * 10)]}\n\nREASON FOR CONSULTATION:\nEvaluation of ${conditions.length > 0 ? conditions[0].name : "symptoms"} and management recommendations.\n\nHISTORY OF PRESENT ILLNESS:\n${patientName} is a ${age}-year-old ${gender} with ${conditions.map(c => c.name).join(", ") || "no significant past medical history"} who is referred for evaluation of ${conditions.length > 0 ? conditions[0].name : "symptoms"}.\n\nPAST MEDICAL HISTORY:\n${conditions.map(c => `- ${c.name}`).join('\n') || "No significant past medical history"}\n\nMEDICATIONS:\n${medications.map(m => `- ${m.name} ${m.dosage} ${m.frequency}`).join('\n') || "No current medications"}\n\nASSESSMENT AND PLAN:\n${conditions.map((c, i) => `${i+1}. ${c.name}: ${Math.random() > 0.6 ? "Recommend continuing current management" : "Recommend adjusting treatment"}. ${medications.some(m => m.name.toLowerCase().includes(c.name.toLowerCase().substring(0, 4))) ? `Continue ${medications.filter(m => m.name.toLowerCase().includes(c.name.toLowerCase().substring(0, 4))).map(m => m.name).join(", ")}` : "Consider initiating medication therapy"}. Follow up in ${Math.floor(Math.random() * 3 + 1)} months.`).join('\n')}\n\nThank you for this consultation. Please contact me with any questions or concerns.`;
}
