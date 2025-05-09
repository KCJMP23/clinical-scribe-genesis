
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

Use realistic clinical language with appropriate medical abbreviations and jargon that would be found in an actual EHR system:
- Use telegraphic language (abbreviated phrases rather than complete sentences) as appropriate for clinical documentation
- Include common abbreviations and acronyms (e.g., Pt for patient, c/o for complains of, Hx for history)
- Use both telegraphic phrases and complete sentences as appropriate for the section
- Employ standard medical notation for vitals (e.g., BP 120/80, HR 72, RR 16, T 98.6F)
- Include section headers where appropriate (ALL CAPS or with colons, e.g., "SUBJECTIVE:" or "A/P:")
- Vary the writing style based on the note section - be concise in some areas and more detailed in others
- Incorporate realistic clinical reasoning and decision-making in abbreviated form
- Reference previous medical history, meds, and labs in assessment and plan using abbreviations
- Use proper medical notation for medications (e.g., "Lisinopril 10mg PO daily")
- Format lists appropriately for clinical documentation (numbered problems, bulleted medications)
- Include realistic medical shorthand (e.g., "+fever", "-SOB", "cont. antibiotics", "f/u 2 weeks")

Pick a specific clinician writing style and maintain it throughout the note (could be detailed, concise, etc.).`;

  // Add detail level instructions
  if (detailLevel === "high") {
    systemPrompt += " Create a very comprehensive and detailed note with extensive information in each section.";
  } else if (detailLevel === "low") {
    systemPrompt += " Create a concise and focused note covering only the most essential information with heavy use of abbreviations and telegraphic style.";
  } else {
    systemPrompt += " Create a moderately detailed note with a balanced amount of information and appropriate clinical brevity.";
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
      basePrompt += `\n\nEnsure the note follows SOAP format with clear SUBJECTIVE, OBJECTIVE, ASSESSMENT, and PLAN sections. Use appropriate abbreviations like "Pt c/o" for patient complaints, "+ for positive findings", "- for negative findings". Include vital signs in the format "VS: BP 120/80, HR 72, RR 16, T 98.6F, SpO2 98% RA". Use telegraphic style throughout and incorporate medical abbreviations appropriately. Format medications with proper notation (e.g., "Lisinopril 10mg PO daily"). Use numbered problems in the Assessment/Plan sections.`;
      break;
    
    case "Progress Note":
      basePrompt += `\n\nCreate a realistic inpatient progress note with heavy use of telegraphic style and abbreviations. Include a 24-hour interval update, current medications, overnight events, new findings, and updated labs. Start with a brief statement about the patient's current status and changes from previous day. Use appropriate medical abbreviations and minimal connecting words. Format the Assessment and Plan in a numbered problem list with status updates and plans for each problem.`;
      break;
    
    case "Narrative Note":
      basePrompt += `\n\nCreate a narrative-style note that tells the patient's story in a flowing format. Include details about symptom progression, patient behaviors, and clinical observations woven together. Use a mix of telegraphic phrases and occasional complete sentences. Include direct quotes from the patient when appropriate and incorporate appropriate medical abbreviations and shorthand. Balance the natural flow of the narrative with proper clinical documentation style.`;
      break;
    
    case "Discharge Summary":
      basePrompt += `\n\nCreate a comprehensive discharge summary with admission date (use today's date minus 3-5 days), discharge date (today), principal diagnosis, secondary diagnoses, hospital course with key events by date, procedures, consultations, discharge medications, follow-up appointments, and discharge instructions. Format medication lists properly with complete dosing information. Use appropriate medical shorthand while maintaining clarity for transitions of care.`;
      break;
      
    case "H&P":
      basePrompt += `\n\nCreate a comprehensive H&P with complete sections for CC, HPI, PMH/PSH/SH/FH, medications, allergies, ROS, physical examination, and assessment/plan. Use appropriate medical abbreviations and format each section according to standard medical documentation practices. Include detail about onset, duration, and characteristics of symptoms in the HPI using the OLDCARTS framework. Create a clear assessment and plan that addresses all active issues in a numbered format.`;
      break;
    
    case "Operative Report":
      basePrompt += `\n\nGenerate a detailed operative report with pre/post-op diagnoses, procedure name, surgeon, assistants, anesthesia type, indications, detailed procedure description, findings, specimens, EBL, complications, and disposition. Use precise surgical terminology and proper formatting. Include all necessary sections and use appropriate medical language while maintaining a formal operative report structure.`;
      break;
    
    case "Consultation Note":
      basePrompt += `\n\nCreate a specialist consultation note that includes reason for consultation, focused history and examination, assessment, and specific recommendations. Begin with acknowledgment of the referring provider. Use specialized terminology appropriate to the relevant field. Format the assessment and recommendations to address the specific consultation questions, and end with a statement of availability for follow-up.`;
      break;
    
    case "Radiology Report":
      basePrompt += `\n\nGenerate a radiologist's interpretation with sections for indication, technique, findings, and impression. Use precise radiological terminology, measurements, and standard abbreviations. Organize findings by anatomical region and provide a concise, prioritized impression section with recommendations if appropriate. Follow standard radiologic report formatting and terminology.`;
      break;
    
    case "Echocardiogram Report":
      basePrompt += `\n\nCreate an echocardiogram report with measurements of cardiac chambers, valvular function, and hemodynamic parameters. Include assessments of ventricular size and function, valve morphology, and any abnormalities detected. Use standard cardiac measurements, abbreviations, and terminology. Format the report with appropriate sections and provide a clear summary of key findings.`;
      break;
  }

  return basePrompt;
}
