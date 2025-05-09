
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
- SUBJECTIVE: Use telegraphic style with abbreviations. Include CC (chief complaint) and HPI (history of present illness) with direct patient quotes. Use standard medical abbreviations (c/o, +, -, etc.) and phrase-style documentation rather than complete sentences.
- OBJECTIVE: Document VS (BP, HR, RR, T, SpO2) in standard format. Present PE findings in system-based format using medical shorthand (NCAT, PERRLA, RRR, CTAB, etc.)
- ASSESSMENT: List problems with assessment in numbered format, use "A/P:" header, and include clinical reasoning in concise phrases.
- PLAN: Document specific plans for each problem using numbered format matching assessment. Use abbreviations for medications (BID, TID, PRN) and brief phrases for follow-up instructions.

Ensure to use telegraphic language throughout, minimize articles and conjunctions, and follow standard clinical documentation conventions with appropriate abbreviations.`;
    
    case "H&P":
      return `Create a comprehensive History & Physical with clear sections:
- CC: Brief statement of patient's presenting problem
- HPI: Detailed narrative using telegraphic style, OLDCARTS framework, and appropriate abbreviations
- PMH/PSH/Meds/Allergies/FH/SH: Use bulleted lists with appropriate abbreviations and minimal connecting words
- ROS: System-based review with positive/negative findings in abbreviated form (+/-)
- PE: Thorough physical exam using standard medical shorthand (HEENT, CV, Pulm, Abd, etc.)
- Labs/Studies: Include relevant results with reference ranges using laboratory abbreviations
- A/P: Problem-based assessment with clear diagnostic reasoning and plan in numbered format

Use concise language with standard medical abbreviations throughout. Format medication lists with proper medical notation (e.g., "Lisinopril 10mg PO daily").`;
    
    case "Progress Note":
      return `Format as a focused hospital Progress Note with highly telegraphic style:
- Interval Hx: Brief update since last note with subjective data using phrase-style documentation
- Objective Data: Updated VS in standard format and focused exam findings with appropriate abbreviations
- A/P: Numbered problem list with brief status update and plan for each

Use a heavily telegraphic style with many abbreviations (pt, cont, d/c, etc.), minimal connecting words, and brief phrases rather than complete sentences. Format medication changes clearly (e.g., "↑ Lasix to 40mg PO BID").`;
    
    case "Discharge Summary":
      return `Create a comprehensive Discharge Summary with:
- Admission/Discharge dates in header format
- Principal and Secondary Diagnoses in list format
- Hospital Course: Major events in chronological order, separated by dates or services, using a mix of phrases and brief sentences
- Procedures/Consultations with dates in list format
- Discharge Vitals in standard abbreviated format
- Discharge Condition described briefly
- Discharge Medications in list format with complete medication details (dose, route, frequency)
- Follow-up instructions in brief, clear directives

Use a more formal structure than progress notes, but maintain clinical efficiency with appropriate abbreviations and concise language. Include reconciliation notes for medication changes.`;
    
    case "Radiology Report":
      return `Structure as a standard Radiology Report:
- INDICATION: Brief clinical reason for study
- TECHNIQUE: Technical details of imaging in abbreviated form
- FINDINGS: Detailed observations in anatomic order using radiologic terminology and standard measurements
- IMPRESSION: Numbered list of conclusions

Use standard radiologic abbreviations and measurement conventions. Be precise with anatomical descriptions while maintaining telegraphic style.`;
    
    case "Echocardiogram Report":
      return `Format as a structured Echo Report:
- INDICATION: Brief reason for study
- TECHNICAL QUALITY: Comment on study quality
- CHAMBERS: LV/RV size and function with measurements (EF, etc.)
- VALVES: Assessment of all valves with measurements
- OTHER STRUCTURES: Pericardium, great vessels, etc.
- IMPRESSION: Key findings and conclusions

Use precise cardiac measurements and terminology. Format in list style with abbreviations and minimal connecting words.`;
    
    case "Narrative Note":
      return `Create a narrative-style clinical documentation that tells the patient's story:
- Begin with patient identification and reason for visit/admission
- Weave together patient history, timeline of symptoms, clinical observations
- Include direct quotes from patient when appropriate
- Integrate past medical events using appropriate clinical abbreviations
- Mix telegraphic phrases with occasional complete sentences
- Include clinical reasoning interspersed with findings
- End with current assessment and recommendations

Use a natural storytelling approach while maintaining clinical precision and appropriate medical shorthand. Include more connecting language than other note types, but preserve medical documentation style.`;

    case "Operative Report":
      return `Structure as a formal operative report with:
- PRE/POST-OP DIAGNOSES: Listed clearly at top
- PROCEDURE: Formatted exactly as it would appear in CPT coding
- SURGEON/ASSISTANTS/ANESTHESIA: Listed in header format
- INDICATIONS: Brief explanation for procedure
- PROCEDURE DESCRIPTION: Chronological, detailed account using surgical terminology and anatomical precision
- FINDINGS: Key observations during surgery
- SPECIMENS: Items removed for pathology
- FLUIDS: EBL, fluids administered
- COMPLICATIONS: Stated explicitly or "none"
- DISPOSITION: Patient condition post-procedure

Use precise anatomical terms and surgical terminology. Format with clear section headers and more complete sentences than other note types, while maintaining clinical efficiency.`;
        
    case "Consultation Note":
      return `Format as a specialist consultation note with:
- REASON FOR CONSULT: Acknowledge referring provider and consult question
- HISTORY: Focused, relevant history using appropriate abbreviations
- EXAMINATION: Targeted findings using standard medical shorthand
- REVIEW OF DATA: Brief summary of pertinent studies with values
- ASSESSMENT: Demonstrate specialist expertise in concise format
- RECOMMENDATIONS: Specific, clear directives addressing the consultation question

Use specialized terminology appropriate to the consulting field. Begin with formal acknowledgment of the referring provider and end with availability for further questions.`;
    
    default:
      return `Structure the note appropriately for a ${noteType} with standard medical terminology and format. 
Use a mix of medical abbreviations and full medical terminology. 
Include appropriate section headers and follow standard documentation conventions for this note type.
Employ telegraphic language with minimal connecting words and appropriate clinical abbreviations.
Format medication lists, vital signs, and other structured data according to clinical documentation standards.`;
  }
}
