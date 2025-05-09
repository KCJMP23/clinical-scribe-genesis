
/**
 * Functions for generating content for different types of clinical notes
 */

import { getRandomDoctorName, generateVitalSigns } from "./noteUtils.ts";

/**
 * Generate SOAP Note content
 */
export function generateSOAPNote(
  patientName: string,
  mrn: string,
  age: number,
  gender: string,
  pronouns: { subj: string, obj: string, poss: string },
  conditions: any[],
  medications: any[],
  date: Date
): string {
  return `SOAP NOTE\nDATE OF SERVICE: ${date.toISOString().split('T')[0]}\nPATIENT: ${patientName}, ${age}yo ${gender}\nMRN: ${mrn}\n\nSUBJECTIVE:\nPatient presents for follow-up of ${conditions.length > 0 ? conditions.map(c => c.name).join(", ") : "routine care"}. ${pronouns.subj.toUpperCase()} reports feeling ${Math.random() > 0.7 ? "well overall" : "some ongoing symptoms"}. ${conditions.length > 0 ? `${pronouns.subj.toUpperCase()} has been managing ${pronouns.poss} ${conditions[0].name} with ${medications.length > 0 ? medications[0].name : "lifestyle modifications"}.` : ""}\n\nOBJECTIVE:\nVital Signs: ${generateVitalSigns()}\nGeneral: Alert and oriented, ${Math.random() > 0.5 ? "no acute distress" : "mild discomfort"}\n\nASSESSMENT:\n${conditions.map((c, i) => `${i+1}. ${c.name}, ${c.status}`).join('\n')}\n\nPLAN:\n${conditions.map((c, i) => {
    const relatedMeds = medications.filter(m => m.name.toLowerCase().includes(c.name.toLowerCase().substring(0, 4)) || Math.random() > 0.7);
    return `${i+1}. ${c.name}: ${relatedMeds.length > 0 ? `Continue ${relatedMeds.map(m => m.name).join(", ")}` : "Monitor symptoms"}. Follow up in ${Math.floor(Math.random() * 5 + 1)} months.`;
  }).join('\n')}`;
}

/**
 * Generate H&P Note content
 */
export function generateHPNote(
  patientName: string,
  mrn: string,
  age: number,
  gender: string,
  conditions: any[],
  medications: any[],
  date: Date
): string {
  return `HISTORY & PHYSICAL\nDATE: ${date.toISOString().split('T')[0]}\nPATIENT: ${patientName}, ${age}yo ${gender}\nMRN: ${mrn}\n\nCHIEF COMPLAINT:\n${conditions.length > 0 ? `"${conditions[0].name} follow-up"` : `"${Math.random() > 0.5 ? "Annual physical" : "Routine check-up"}"`}\n\nHISTORY OF PRESENT ILLNESS:\nPatient is a ${age}-year-old ${gender} with a history of ${conditions.map(c => c.name).join(", ") || "no significant medical problems"} who presents for ${conditions.length > 0 ? `follow-up of ${conditions[0].name}` : "annual physical examination"}.\n\nPAST MEDICAL HISTORY:\n${conditions.map(c => `- ${c.name}, diagnosed ${new Date(c.onset_date).getFullYear()}`).join('\n') || "No significant past medical history"}\n\nMEDICATIONS:\n${medications.map(m => `- ${m.name} ${m.dosage} ${m.frequency}`).join('\n') || "No active medications"}\n\nPHYSICAL EXAMINATION:\nVital Signs: ${generateVitalSigns()}\nGeneral: ${Math.random() > 0.7 ? "Well-appearing, in no acute distress" : "Alert, oriented, mild distress"}\nHEENT: Normocephalic, atraumatic, pupils equal, round, and reactive to light\n\nASSESSMENT & PLAN:\n${conditions.map((c, i) => `${i+1}. ${c.name}: ${c.status === "active" ? "Currently active, " : "Resolved, "}${medications.some(m => m.name.toLowerCase().includes(c.name.toLowerCase().substring(0, 4))) ? `continue current regimen of ${medications.filter(m => m.name.toLowerCase().includes(c.name.toLowerCase().substring(0, 4))).map(m => m.name).join(", ")}` : "monitor symptoms"}`).join('\n')}`;
}

/**
 * Generate Progress Note content
 */
export function generateProgressNote(
  patientName: string,
  patientDOB: Date,
  age: number,
  gender: string,
  pronouns: { subj: string, obj: string, poss: string },
  conditions: any[],
  medications: any[],
  date: Date
): string {
  return `PROGRESS NOTE\nDATE OF SERVICE: ${date.toISOString().split('T')[0]}\nPATIENT: ${patientName}\nDOB: ${patientDOB.toISOString().split('T')[0]}\nATTENDING: Dr. ${getRandomDoctorName()}\n\nSUBJECTIVE:\nPatient reports ${Math.random() > 0.5 ? "improvement in symptoms" : "ongoing symptoms"} since last visit. ${pronouns.subj.toUpperCase()} rates ${pronouns.poss} pain as ${Math.floor(Math.random() * 5 + 2)}/10. ${pronouns.subj.toUpperCase()} ${Math.random() > 0.5 ? "has been taking medications as prescribed" : "admits to occasionally missing doses"}.\n\nOBJECTIVE:\nVital Signs: ${Math.random() > 0.9 ? "Unstable" : "Stable"}, ${generateVitalSigns()}\n\nASSESSMENT/PLAN:\n${conditions.map((c, i) => `${i+1}. ${c.name}, ${c.status}: ${Math.random() > 0.6 ? "Stable" : Math.random() > 0.5 ? "Improving" : "Worsening"}. ${medications.some(m => m.name.toLowerCase().includes(c.name.toLowerCase().substring(0, 4))) ? "Continue current medications" : "Consider starting medication therapy"}. Follow up in ${Math.floor(Math.random() * 5 + 1)} months.`).join('\n')}`;
}

/**
 * Generate Discharge Summary content
 */
export function generateDischargeSummary(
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
  return `DISCHARGE SUMMARY\nPATIENT: ${patientName}\nMRN: ${mrn}\nDOB: ${patientDOB.toISOString().split('T')[0]}\nADMIT DATE: ${new Date(date.getTime() - Math.random() * 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]}\nDISCHARGE DATE: ${date.toISOString().split('T')[0]}\nATTENDING PHYSICIAN: Dr. ${getRandomDoctorName()}\n\nADMISSION DIAGNOSIS:\n${conditions.length > 0 ? conditions[0].name : "Evaluation of symptoms"}\n\nDISCHARGE DIAGNOSIS:\n${conditions.map(c => c.name).join("\n")}\n\nBRIEF HISTORY:\n${patientName} is a ${age}-year-old ${gender} with a history of ${conditions.map(c => c.name).join(", ") || "no significant medical history"} who presented with ${conditions.length > 0 ? `symptoms related to ${conditions[0].name}` : "nonspecific symptoms requiring evaluation"}.\n\nHOSPITAL COURSE:\nThe patient was admitted for ${conditions.length > 0 ? `management of ${conditions[0].name}` : "diagnostic evaluation"}. During the hospital stay, ${pronouns.subj} received ${medications.length > 0 ? medications.map(m => m.name).join(", ") : "supportive care"}. ${pronouns.subj.toUpperCase()} ${Math.random() > 0.7 ? "improved clinically" : "stabilized"} and is now ready for discharge.\n\nDISCHARGE MEDICATIONS:\n${medications.map(m => `- ${m.name} ${m.dosage} ${m.frequency}`).join('\n') || "No medications prescribed at discharge"}\n\nFOLLOW-UP:\n1. Primary Care: ${Math.floor(Math.random() * 2 + 1)} week(s)\n2. ${conditions.length > 0 ? `${conditions[0].name} follow-up: ${Math.floor(Math.random() * 4 + 2)} weeks` : "No specialty follow-up required"}`;
}

/**
 * Generate Consultation Note content
 */
export function generateConsultationNote(
  patientName: string,
  mrn: string,
  age: number,
  gender: string,
  conditions: any[],
  medications: any[],
  date: Date
): string {
  const specialties = ["Cardiology", "Pulmonology", "Gastroenterology", "Neurology", "Endocrinology", 
                     "Rheumatology", "Nephrology", "Hematology", "Infectious Disease", "Psychiatry"];
  const specialty = specialties[Math.floor(Math.random() * specialties.length)];

  return `CONSULTATION NOTE\nDATE: ${date.toISOString().split('T')[0]}\nPATIENT: ${patientName}, ${age}yo ${gender}\nMRN: ${mrn}\nCONSULTING SERVICE: ${specialty}\n\nREASON FOR CONSULTATION:\nEvaluation of ${conditions.length > 0 ? conditions[0].name : "symptoms"} and management recommendations.\n\nHISTORY OF PRESENT ILLNESS:\n${patientName} is a ${age}-year-old ${gender} with ${conditions.map(c => c.name).join(", ") || "no significant past medical history"} who is referred for evaluation of ${conditions.length > 0 ? conditions[0].name : "symptoms"}.\n\nPAST MEDICAL HISTORY:\n${conditions.map(c => `- ${c.name}`).join('\n') || "No significant past medical history"}\n\nMEDICATIONS:\n${medications.map(m => `- ${m.name} ${m.dosage} ${m.frequency}`).join('\n') || "No current medications"}\n\nASSESSMENT AND PLAN:\n${conditions.map((c, i) => `${i+1}. ${c.name}: ${Math.random() > 0.6 ? "Recommend continuing current management" : "Recommend adjusting treatment"}. ${medications.some(m => m.name.toLowerCase().includes(c.name.toLowerCase().substring(0, 4))) ? `Continue ${medications.filter(m => m.name.toLowerCase().includes(c.name.toLowerCase().substring(0, 4))).map(m => m.name).join(", ")}` : "Consider initiating medication therapy"}. Follow up in ${Math.floor(Math.random() * 3 + 1)} months.`).join('\n')}\n\nThank you for this consultation. Please contact me with any questions or concerns.`;
}

/**
 * Generate note content based on type, patient, and date
 */
export function generateNoteByType(
  noteType: string, 
  date: Date, 
  patient: any, 
  conditions: any[] | null, 
  medications: any[] | null
): string {
  const patientName = `${patient.first_name} ${patient.last_name}`;
  const patientDOB = new Date(patient.date_of_birth);
  const ageDuringVisit = Math.floor((date.getTime() - patientDOB.getTime()) / (365.25 * 24 * 60 * 60 * 1000));
  const gender = patient.gender === "M" ? "male" : "female";
  const pronouns = gender === "male" ? 
    { subj: "he", obj: "him", poss: "his" } : 
    { subj: "she", obj: "her", poss: "her" };
  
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
