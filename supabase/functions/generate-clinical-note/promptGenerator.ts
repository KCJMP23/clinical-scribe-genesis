
import { calculateAge } from "./utils.ts";

/**
 * Generate the system prompt for OpenAI based on note type and detail level
 */
export function generateSystemPrompt(
  noteType: string,
  detailLevel: string = "medium",
  customInstructions?: string,
  template?: any
): string {
  // Base system prompt
  let prompt = `You are an expert clinical documentation specialist with extensive experience in healthcare documentation. 
Your task is to generate a realistic ${noteType} based on the patient information provided.

Your note should:
- Follow standard ${noteType} format and structure
- Use appropriate clinical terminology and medical abbreviations
- Match the detail level requested (${detailLevel})
- Include only information that would be realistically available
- Use telegraphic language typical of clinical notes (shorter phrases, not full sentences)
- Include appropriate section headers
- Write from the perspective of a healthcare provider`;

  // Adjust based on detail level
  if (detailLevel === "brief") {
    prompt += `\n\nCreate a concise note with essential information only. Focus on key findings and recommendations. Use even more telegraphic style and abbreviations.`;
  } else if (detailLevel === "detailed") {
    prompt += `\n\nCreate a comprehensive note with thorough documentation. Include detailed findings, assessments, and plans, still using appropriate medical abbreviations and telegraphic style.`;
  }

  // Add guidance for specific note types
  if (noteType.toLowerCase().includes("soap")) {
    prompt += `\n\nStructure the note with clear SOAP (Subjective, Objective, Assessment, Plan) sections.
Use abbreviated section headers (S:, O:, A:, P:) and telegraphic style.
Include chief complaint, vital signs, examination findings, diagnoses, and a clear plan.`;
  } else if (noteType.toLowerCase().includes("progress")) {
    prompt += `\n\nStructure as a follow-up note that documents the patient's course.
Include interval history, current status of active problems, and updated plans.
Use abbreviated section headers and telegraphic style.`;
  } else if (noteType.toLowerCase().includes("discharge")) {
    prompt += `\n\nStructure as a comprehensive summary of the hospital stay.
Include admission diagnosis, hospital course, procedures performed, discharge diagnoses, medications, and follow-up instructions.
Use appropriate section headers and be thorough with discharge instructions.`;
  } else if (noteType.toLowerCase().includes("operative")) {
    prompt += `\n\nStructure as a formal operative report with standard sections:
Preoperative Diagnosis, Postoperative Diagnosis, Procedure, Surgeon, Anesthesia, Findings, and Procedure Description.
Be specific and detailed in the procedure description section.`;
  } else if (noteType.toLowerCase().includes("consult")) {
    prompt += `\n\nStructure as a specialist consultation with:
Reason for consult, History of Present Illness focused on the consultant's domain, Exam Findings, Assessment, and Recommendations.
End with a brief statement thanking the referring provider.`;
  }

  // Include information about using medical abbreviations and terminology
  prompt += `\n\nUse common medical abbreviations and shorthand appropriately:
- Use "c/o" for "complains of"
- Use "s/p" for "status post"
- Use "h/o" for "history of"
- Use "pt" for "patient" 
- Use "dx" for "diagnosis"
- Use "hx" for "history"
- Use "tx" for "treatment"
- Use "sx" for "symptoms"
- Use "VS" for "vital signs"
- Use "WNL" for "within normal limits"
- Use "NAD" for "no acute distress"
- Use "SOB" for "shortness of breath"
- Use "CP" for "chest pain"
- Use "N/V" for "nausea/vomiting"
- Use "f/u" for "follow up"
- Use "w/" for "with" and "w/o" for "without"
- Use "bilat" for "bilateral"
- Use "A&Ox3" for "alert and oriented to person, place, and time"
- Use medication shorthand like "PO" (by mouth), "BID" (twice daily), "TID" (three times daily), "QID" (four times daily), "PRN" (as needed)

Use telegraphic language - shorter phrases typical of clinical notes rather than complete sentences.
For example: 
- "Pt c/o SOB x2 days. No fever. Denies CP."
- "Gen: NAD. VS stable. Lungs CTA bilat."
- "A/P: HTN - cont Lisinopril, monitor BP"`;

  // Add template-specific instructions if a template was provided
  if (template) {
    prompt += `\n\nYou are generating a note using the "${template.name}" template. 
Follow the structure and format of this template type.`;
  }

  // Add any custom instructions
  if (customInstructions) {
    prompt += `\n\n${customInstructions}`;
  }

  return prompt;
}

/**
 * Generate the user message for OpenAI based on patient data
 */
export function generateUserMessage(
  noteType: string,
  patientName: string,
  mrn: string,
  age: number,
  gender: string,
  dateOfBirth: string,
  conditions: string,
  medications: string,
  labResults: string,
  template?: any
): string {
  // Start with the basic patient information
  let message = `Generate a ${noteType} for the following patient:\n\n`;
  message += `Patient: ${patientName}\n`;
  message += `MRN: ${mrn}\n`;
  message += `Gender: ${gender}\n`;
  message += `Age: ${age}\n`;
  message += `DOB: ${dateOfBirth}\n\n`;

  // Add medical condition information
  message += `Medical Conditions: ${conditions || "None documented"}\n\n`;

  // Add medication information
  message += `Current Medications: ${medications || "None documented"}\n\n`;

  // Add lab results information
  message += `Recent Lab Results: ${labResults || "None documented"}\n\n`;

  // Add today's date for reference
  const today = new Date();
  message += `Today's Date: ${today.toISOString().split('T')[0]}\n\n`;

  // Add specific requests based on note type
  if (noteType.toLowerCase().includes("soap") || noteType.toLowerCase().includes("progress")) {
    message += `Please include vital signs in the Objective section. 
Include appropriate assessments for the documented conditions. 
Create a detailed plan for each active medical condition.\n\n`;
  } else if (noteType.toLowerCase().includes("discharge")) {
    message += `Assume the patient was admitted 3-7 days ago for their primary condition.
Create a plausible hospital course narrative.
Include detailed discharge medications and follow-up instructions.\n\n`;
  } else if (noteType.toLowerCase().includes("operative")) {
    message += `Select one of the patient's conditions that might require a surgical intervention. 
Create a detailed operative report for a procedure appropriate for that condition.
Include realistic technical details about the procedure.\n\n`;
  } else if (noteType.toLowerCase().includes("consult")) {
    message += `Select one of the patient's conditions that might require specialist consultation.
Write a consultation note from the appropriate specialist's perspective.
Include specialist-specific recommendations for management.\n\n`;
  } else if (noteType.toLowerCase().includes("h&p")) {
    message += `Create a comprehensive History and Physical examination.
Include detailed past medical history, family history, social history, and review of systems.
Document a complete physical examination appropriate for the patient's conditions.\n\n`;
  }

  // Request proper clinical formatting and abbreviations
  message += `Format this note as an authentic clinical document with:
- Appropriate clinical shorthand and abbreviations as used in real EHR systems
- Telegraphic language (shorter phrases typical of clinical notes)
- Standard section formatting for this note type
- Date and signature line at the end
- Slightly varied level of detail or conciseness between sections to reflect natural documentation style\n\n`;

  // Add template-specific information
  if (template) {
    message += `Use the "${template.name}" template structure for this note.\n\n`;
  }

  return message;
}
