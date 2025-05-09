
/**
 * Note style guidance based on note type
 */

/**
 * Get style guidance based on note type
 */
export function getNoteStyleGuidance(noteType: string): string {
  switch (noteType) {
    case "SOAP Note":
      return `Structure this as a SOAP Note with distinct sections:
- Subjective: Include CC (chief complaint) and HPI (history of present illness) with patient quotes. Use abbreviations (c/o, +, -, etc.) and telegraphic style.
- Objective: Document VS (BP, HR, RR, T, SpO2), PE findings in system-based format. Use medical shorthand (WNL, PERRLA, etc.)
- Assessment: List problems with assessment in numbered format
- Plan: Document specific plans for each problem using numbered format matching assessment`;
    
    case "H&P":
      return `Create a comprehensive History & Physical with clear sections:
- CC: Brief statement of patient's presenting problem
- HPI: Detailed narrative of present illness with OLDCARTS framework
- PMH, PSH, Meds, Allergies, FH, SH: Use lists with appropriate abbreviations
- ROS: Complete system-based review with positive/negative findings
- PE: Thorough physical exam with standard abbreviations (HEENT, CV, Resp, Abd, etc.)
- Labs/Studies: Include relevant results with reference ranges
- Assessment/Plan: Problem-based assessment with clear diagnostic reasoning and plan`;
    
    case "Progress Note":
      return `Format as a focused hospital Progress Note:
- Interval History: Brief update since last note with subjective data
- Objective Data: Include updated VS and focused exam findings, new labs/studies
- Assessment: Numbered problem list with brief status update for each
- Plan: Concise action items organized by problem
Use a more telegraphic style with many abbreviations (pt, cont, d/c, etc.)`;
    
    case "Discharge Summary":
      return `Create a comprehensive Discharge Summary with:
- Admission/Discharge dates
- Diagnoses (primary and secondary)
- Brief Hospital Course: Major events, separated by dates or services
- Procedures/Consultations with dates
- Discharge Vitals and Physical Exam
- Discharge Condition
- Discharge medications with reconciliation notes
- Follow-up instructions and appointments
- Use a mix of complete sentences and lists`;
    
    case "Radiology Report":
      return `Structure as a standard Radiology Report:
- Indication: Brief clinical reason for study
- Technique: Technical details of imaging (can include contrast use)
- Findings: Detailed observations in anatomic order
- Impression: Numbered list of conclusions
Use standard radiologic terminology and measurements`;
    
    case "Echocardiogram Report":
      return `Format as a structured Echo Report:
- Indication: Brief reason for study
- Technical Quality: Comment on study quality
- Chambers: LV/RV size and function with measurements (EF, etc.)
- Valves: Assessment of all valves with measurements
- Other structures: Pericardium, great vessels, etc.
- Impression: Key findings and conclusions
Use precise cardiac measurements and terminology`;
    
    case "Narrative Note":
      return `Create a narrative-style clinical documentation that tells the patient's story in a flowing format:
- Begin with patient identification and reason for visit/admission
- Weave together patient history, timeline of symptoms, clinical observations
- Include direct quotes from patient when appropriate
- Integrate past medical events and their relevance to current situation
- Mix telegraphic phrases with complete sentences
- Include clinical reasoning interspersed with findings
- End with current assessment and recommendations
- Use a natural storytelling approach that maintains clinical precision`;

    case "Operative Report":
      return `Structure as a formal operative report with:
- Pre-operative and post-operative diagnoses
- Procedure name (formatted exactly as it would appear in CPT coding)
- Surgeon, assistants, and anesthesia type
- Indications for procedure
- Detailed description of surgical technique in chronological order
- Findings during surgery
- Specimens removed
- Estimated blood loss, fluids, and complications
- Patient's condition upon leaving the operating room
Use precise anatomical terms and describe each step of the procedure`;
        
    case "Consultation Note":
      return `Format as a specialist consultation note with:
- Opening that acknowledges referring provider and consultation question
- Focused history relevant to the consultation
- Targeted physical examination findings
- Review of pertinent studies and results
- Assessment that demonstrates specialist expertise
- Specific recommendations addressing the consultation question
- Closing that offers availability for further questions
Use language appropriate to the specialist field (e.g., cardiology, neurology)`;
    
    default:
      return `Structure the note appropriately for a ${noteType} with standard medical terminology and format. 
Use a mix of medical abbreviations and full medical terminology. 
Include appropriate section headers and follow standard documentation conventions for this note type.`;
  }
}
