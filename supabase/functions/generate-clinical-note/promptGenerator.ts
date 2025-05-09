
import { getNoteStyleGuidance } from "./noteStyles.ts";

/**
 * Generate the system prompt for OpenAI
 */
export function generateSystemPrompt(
  noteType: string, 
  detailLevel: string = "medium", 
  customInstructions?: string, 
  template?: any
): string {
  let systemPrompt = `You are an expert medical scribe creating a ${noteType} for a medical provider. 
Generate a detailed, realistic, and medically accurate ${noteType} based on the patient information provided.
Use formal medical terminology and structure the note appropriately for a ${noteType}.

${getNoteStyleGuidance(noteType)}

Use realistic clinical language with appropriate medical abbreviations and jargon that would be found in an actual EHR system like Epic:
- Include common abbreviations and acronyms (e.g., Pt for patient, c/o for complains of, Hx for history)
- Use both telegraphic phrases and complete sentences as appropriate for the section
- Employ standard medical notation for vitals (e.g., BP, HR, RR, T)
- Include section headers where appropriate (CC, HPI, ROS, PE, A/P)
- Vary the writing style based on the note section - be concise in some areas and more detailed in others
- Incorporate realistic clinical reasoning and decision-making
- Reference previous medical history, meds, and labs in assessment and plan

Pick a specific clinician writing style and maintain it throughout the note (could be detailed, concise, etc.).`;

  // Add detail level instructions
  if (detailLevel === "high") {
    systemPrompt += " Create a very comprehensive and detailed note with extensive information in each section.";
  } else if (detailLevel === "low") {
    systemPrompt += " Create a concise and focused note covering only the most essential information.";
  } else {
    systemPrompt += " Create a moderately detailed note with a balanced amount of information.";
  }

  // Add template instructions if provided
  if (template) {
    systemPrompt += `\nUse the following template format: "${template.name}". Structure your response to match this template format.`;
  }

  // Add custom instructions if provided
  if (customInstructions) {
    systemPrompt += `\nAdditional instructions: ${customInstructions}`;
  }

  return systemPrompt;
}

/**
 * Generate a tailored user message based on note type
 */
export function generateUserMessage(
  noteType: string, 
  fullName: string, 
  mrn: string, 
  age: number, 
  gender: string, 
  dateOfBirth: string,
  conditionsList: string,
  medicationsList: string,
  labsList: string,
  template: any
): string {
  let basePrompt = `Generate a ${noteType} for the following patient:
            
Patient Name: ${fullName}
MRN: ${mrn}
Age: ${age}
Gender: ${gender}
Date of Birth: ${dateOfBirth}

Conditions: ${conditionsList}
Medications: ${medicationsList}
Lab Results: ${labsList}

Please generate a complete ${noteType} that would be found in an electronic health record.`;

  if (template) {
    basePrompt += ` Follow the ${template.name} format.`;
  }

  // Add note-specific extensions
  switch (noteType) {
    case "SOAP Note":
      basePrompt += `\n\nEnsure the note follows SOAP format with clear Subjective, Objective, Assessment, and Plan sections. Use appropriate abbreviations like "Pt c/o" for patient complaints, "+ for positive findings", "- for negative findings". Include vital signs in the format "VS: BP 120/80, HR 72, RR 16, T 98.6F, SpO2 98% RA". The Subjective should include the patient's chief complaint and history of present illness. The Objective should include vital signs and physical examination findings. The Assessment should include diagnoses with reasoning, and the Plan should detail treatment steps for each diagnosis.`;
      break;
    
    case "Progress Note":
      basePrompt += `\n\nCreate a realistic inpatient progress note for this patient. Include a 24-hour interval update, current medications, overnight events, new findings, updated labs, and adjusted plan. Use the format typically seen in daily rounds documentation. Start with a brief statement about the patient's current status and any changes from previous day. Include relevant details about treatment response and upcoming plans for care transitions. Use appropriate medical abbreviations and terminology used by healthcare providers for daily documentation.`;
      break;
    
    case "Narrative Note":
      basePrompt += `\n\nCreate a narrative-style note that tells the patient's story in a flowing format. Include details about symptom progression, patient behaviors, relevant social factors, and clinical observations woven together. Mix telegraphic phrases with complete sentences in a way that mimics a clinician's storytelling documentation style. Reference missed medications or appointments if relevant to the patient's conditions. Ensure the note has a natural flow while maintaining clinical precision. Include direct quotes from the patient when appropriate to add authenticity.`;
      break;
    
    case "Discharge Summary":
      basePrompt += `\n\nCreate a comprehensive discharge summary including admission date (use today's date minus 3-5 days), discharge date (today), principal diagnosis, secondary diagnoses, brief hospital course highlighting key events by date, procedures, consultations, discharge medications with instructions, follow-up appointments, and discharge instructions. Format this as a formal hospital discharge document with clear sections. Include a brief narrative of the hospital course that shows progression from admission to discharge. List medications with dosing, frequency and duration. Include specific follow-up instructions with timeframes.`;
      break;
      
    case "H&P":
      basePrompt += `\n\nCreate a comprehensive History and Physical (H&P) note with complete sections for chief complaint, HPI, past medical/surgical/social history, medications, allergies, family history, review of systems, physical examination, and assessment/plan. Include details about onset, duration, and characteristics of symptoms in the HPI. Use a standard physical exam format with all major body systems. Create a clear assessment and plan that addresses all active issues.`;
      break;
    
    case "Operative Report":
      basePrompt += `\n\nGenerate a detailed operative report with pre-operative and post-operative diagnoses, name of procedure, indication for surgery, description of findings, and a systematic description of the surgical technique. Include details about anesthesia, positioning, prep, incision, key surgical steps, closure, and disposition. Use appropriate surgical terminology and anatomical descriptions. Include estimated blood loss, complications (or note their absence), and the patient's condition at the end of the procedure.`;
      break;
    
    case "Consultation Note":
      basePrompt += `\n\nCreate a specialist consultation note that includes the reason for consultation, focused history and examination relevant to the consult question, assessment, and specific recommendations. Begin with acknowledgment of the referring provider. Focus on the clinical question being asked and provide clear expert opinions and management recommendations. End with a statement of availability for follow-up questions. Use language that demonstrates specialist expertise in the relevant field.`;
      break;
    
    case "Radiology Report":
      basePrompt += `\n\nGenerate a radiologist's interpretation of imaging findings with appropriate sections for technique, comparison, findings, and impression. Use precise radiological terminology to describe anatomy and abnormalities. Organize findings by anatomical region and provide a concise, prioritized impression section with recommendations if appropriate. Include measurements for any significant findings and note both positive and pertinent negative findings.`;
      break;
    
    case "Echocardiogram Report":
      basePrompt += `\n\nCreate an echocardiogram report with measurements of cardiac chambers, valvular function, and hemodynamic parameters. Include assessments of LV size and function with ejection fraction, RV function, atrial sizes, valve morphology and function (all four valves), and any abnormalities detected. Use standard measurements and provide normal value ranges. Conclude with a clear summary of key findings.`;
      break;
  }

  return basePrompt;
}
