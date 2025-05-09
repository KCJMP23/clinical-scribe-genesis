
/**
 * Medical abbreviations and shorthand for clinical documentation
 */

// Common medical abbreviations
export const medicalAbbreviations: Record<string, string> = {
  // Vital signs
  "BP": "blood pressure",
  "HR": "heart rate",
  "RR": "respiratory rate",
  "T": "temperature",
  "SpO2": "oxygen saturation",
  "VS": "vital signs",
  
  // Status and directions
  "PRN": "as needed",
  "QD": "once daily",
  "BID": "twice daily",
  "TID": "three times daily",
  "QID": "four times daily",
  "QHS": "at bedtime",
  "AC": "before meals",
  "PC": "after meals",
  "PO": "by mouth",
  "IV": "intravenous",
  "IM": "intramuscular",
  "SQ": "subcutaneous",
  "NPO": "nothing by mouth",
  "c/o": "complains of",
  "s/p": "status post",
  "h/o": "history of",
  "r/o": "rule out",
  "d/t": "due to",
  "pt": "patient",
  "tx": "treatment",
  "dx": "diagnosis",
  "hx": "history",
  "px": "physical examination",
  "Rx": "prescription",
  "Sx": "symptoms",
  "O2": "oxygen",
  "SOB": "shortness of breath",
  "N/V": "nausea/vomiting",
  "CP": "chest pain",
  "HA": "headache",
  "abd": "abdominal",
  "UE": "upper extremity",
  "LE": "lower extremity",
  "b/l": "bilateral",
  "L": "left",
  "R": "right",
  "WNL": "within normal limits",
  "f/u": "follow up",
  "yo": "year old",
  "w/": "with",
  "w/o": "without",
  "CTA": "clear to auscultation",
  "NAD": "no acute distress",
  "A&Ox3": "alert and oriented to person, place, and time",
  "A&Ox4": "alert and oriented to person, place, time, and situation",
  "NKDA": "no known drug allergies",
  "VSS": "vital signs stable",
  "w/u": "workup",
};

// Medical history abbreviations
export const historyAbbreviations: Record<string, string> = {
  "PMH": "past medical history",
  "PSH": "past surgical history",
  "FH": "family history",
  "SH": "social history",
  "NKDA": "no known drug allergies",
  "NKA": "no known allergies",
  "CM": "current medications",
  "HPI": "history of present illness",
  "ROS": "review of systems"
};

// SOAP note section abbreviations
export const soapAbbreviations: Record<string, string> = {
  "S": "subjective",
  "O": "objective",
  "A": "assessment",
  "P": "plan",
  "A/P": "assessment and plan",
  "S/O": "subjective and objective"
};

// Clinical phrase templates with abbreviations
export const clinicalPhrases: Record<string, string[]> = {
  "normalExam": [
    "Gen: A&Ox3, NAD",
    "Patient WNL, VSS",
    "No acute distress, well-appearing",
    "Alert, oriented, and cooperative",
    "Gen: Well-nourished, well-developed, NAD"
  ],
  "followUp": [
    "F/u in 2 weeks",
    "RTC in 3 months",
    "Return to clinic PRN",
    "Schedule f/u appointment in 4-6 weeks",
    "F/u with PCP in 1 month",
    "Return as needed for worsening sx"
  ],
  "medicationInstructions": [
    "Take PO q.d. with food",
    "Take PO BID on empty stomach",
    "Administer PRN for pain",
    "Continue current med regimen",
    "Take PO TID with meals",
    "Take QHS"
  ],
  "negativeFindings": [
    "Denies CP, SOB, N/V",
    "(-) fever, chills, n/v",
    "No c/o dizziness or HA",
    "Denies weight loss, night sweats",
    "Denies changes in bowel habits",
    "(-) vision changes, (-) hearing loss"
  ],
  "positiveFindings": [
    "Pt c/o intermittent CP x2 days",
    "Reports SOB w/ minimal exertion",
    "Endorses n/v since yesterday",
    "c/o bilateral LE edema",
    "Reports increased pain, rated 7/10"
  ],
  "physicalExam": [
    "Lungs CTA bilat",
    "Abd soft, NT/ND",
    "CV: RRR, nl S1/S2, no m/r/g",
    "HEENT WNL",
    "Neuro: CN II-XII intact",
    "Skin: No rashes or lesions noted"
  ]
};

/**
 * Apply medical shorthand to a text string
 * @param text The text to transform
 * @param useAbbreviations Whether to convert words to abbreviations
 * @returns Text with medical shorthand applied
 */
export function applyMedicalShorthand(text: string, useAbbreviations: boolean = true): string {
  // If we're not using abbreviations, return the text as-is
  if (!useAbbreviations) return text;
  
  let result = text;
  
  // Get random clinical phrases for certain contexts
  result = result.replace(/\[NORMAL_EXAM\]/g, () => {
    const phrases = clinicalPhrases.normalExam;
    return phrases[Math.floor(Math.random() * phrases.length)];
  });
  
  result = result.replace(/\[FOLLOW_UP\]/g, () => {
    const phrases = clinicalPhrases.followUp;
    return phrases[Math.floor(Math.random() * phrases.length)];
  });
  
  result = result.replace(/\[PE_FINDING\]/g, () => {
    const phrases = clinicalPhrases.physicalExam;
    return phrases[Math.floor(Math.random() * phrases.length)];
  });
  
  result = result.replace(/\[NEG_FINDING\]/g, () => {
    const phrases = clinicalPhrases.negativeFindings;
    return phrases[Math.floor(Math.random() * phrases.length)];
  });
  
  result = result.replace(/\[POS_FINDING\]/g, () => {
    const phrases = clinicalPhrases.positiveFindings;
    return phrases[Math.floor(Math.random() * phrases.length)];
  });
  
  // Replace common phrases with medical abbreviations
  const commonPhrases: Record<string, string> = {
    "complains of": "c/o",
    "history of": "h/o",
    "status post": "s/p",
    "with": "w/",
    "without": "w/o",
    "blood pressure": "BP",
    "heart rate": "HR",
    "respiratory rate": "RR",
    "oxygen saturation": "SpO2",
    "shortness of breath": "SOB",
    "chest pain": "CP",
    "follow up": "f/u",
    "year old": "yo",
    "diagnosis": "dx",
    "patient": "pt",
    "treatment": "tx",
    "prescription": "Rx",
    "symptoms": "sx",
    "physical examination": "PE",
    "vital signs": "VS",
    "within normal limits": "WNL",
    "no acute distress": "NAD",
    "as needed": "PRN",
    "twice daily": "BID",
    "three times daily": "TID",
    "four times daily": "QID",
    "by mouth": "PO",
    "clear to auscultation": "CTA",
    "no known drug allergies": "NKDA",
    "vital signs stable": "VSS",
    "workup": "w/u",
  };
  
  // Apply common phrase replacements
  Object.entries(commonPhrases).forEach(([phrase, abbreviation]) => {
    // Use regex to match whole words only
    const regex = new RegExp(`\\b${phrase}\\b`, 'gi');
    result = result.replace(regex, abbreviation);
  });
  
  return result;
}

/**
 * Generate realistic vital signs for clinical documentation
 * @param variation How much the vitals should vary from normal (0-1)
 */
export function generateVitalSigns(variation: number = 0.2): {
  bloodPressure: string;
  heartRate: string;
  respiratoryRate: string;
  temperature: string;
  oxygenSaturation: string;
} {
  // Normal baseline values
  const baselineSystolic = 120;
  const baselineDiastolic = 80;
  const baselineHeartRate = 72;
  const baselineRespRate = 16;
  const baselineTemp = 98.6;
  const baselineO2 = 98;
  
  // Calculate variation range
  const systolicVar = Math.floor(baselineSystolic * variation);
  const diastolicVar = Math.floor(baselineDiastolic * variation);
  const hrVar = Math.floor(baselineHeartRate * variation);
  const rrVar = Math.floor(baselineRespRate * variation * 0.5); // Less variation for resp
  const tempVar = baselineTemp * variation * 0.1; // Less variation for temp
  const o2Var = Math.floor(baselineO2 * variation * 0.05); // Very small variation for O2
  
  // Generate random variations
  const randomSystolic = baselineSystolic + Math.floor(Math.random() * systolicVar * 2) - systolicVar;
  const randomDiastolic = baselineDiastolic + Math.floor(Math.random() * diastolicVar * 2) - diastolicVar;
  const randomHeartRate = baselineHeartRate + Math.floor(Math.random() * hrVar * 2) - hrVar;
  const randomRespRate = baselineRespRate + Math.floor(Math.random() * rrVar * 2) - rrVar;
  const randomTemp = baselineTemp + (Math.random() * tempVar * 2) - tempVar;
  const randomO2 = baselineO2 - Math.floor(Math.random() * o2Var); // O2 usually only goes down
  
  return {
    bloodPressure: `${randomSystolic}/${randomDiastolic}`,
    heartRate: `${randomHeartRate}`,
    respiratoryRate: `${randomRespRate}`,
    temperature: `${randomTemp.toFixed(1)}°F`,
    oxygenSaturation: `${randomO2}%`
  };
}

// Format a medication list with proper abbreviations
export function formatMedications(medications: string[]): string {
  if (!medications || medications.length === 0) {
    return "No current medications";
  }
  
  return medications
    .map(med => {
      // Add administration abbreviations if not specified
      if (!med.includes(' PO ') && !med.includes(' IV ') && !med.includes(' IM ')) {
        if (med.toLowerCase().includes('injection') || med.toLowerCase().includes('infusion')) {
          return med.replace(/(\d+\s*mg|\d+\s*mcg)/, '$1 IV');
        } else {
          return med.replace(/(\d+\s*mg|\d+\s*mcg)/, '$1 PO');
        }
      }
      
      // Add frequency abbreviations if not specified
      if (!med.includes(' daily') && !med.includes(' BID') && 
          !med.includes(' TID') && !med.includes(' QID') && 
          !med.includes(' QHS') && !med.includes(' PRN')) {
        return `${med} QD`;
      }
      
      // Replace common phrases with abbreviations
      let formattedMed = med;
      formattedMed = formattedMed.replace(/once daily/gi, 'QD');
      formattedMed = formattedMed.replace(/twice daily/gi, 'BID');
      formattedMed = formattedMed.replace(/three times daily/gi, 'TID');
      formattedMed = formattedMed.replace(/four times daily/gi, 'QID');
      formattedMed = formattedMed.replace(/at bedtime/gi, 'QHS');
      formattedMed = formattedMed.replace(/as needed/gi, 'PRN');
      formattedMed = formattedMed.replace(/by mouth/gi, 'PO');
      
      return formattedMed;
    })
    .join('\n');
}

// Format clinical note sections with proper abbreviations and telegraphic style
export function formatClinicalSection(sectionType: 'subjective' | 'objective' | 'assessment' | 'plan', content: string): string {
  let header = '';
  
  switch (sectionType) {
    case 'subjective':
      header = 'S:';
      break;
    case 'objective':
      header = 'O:';
      break;
    case 'assessment':
      header = 'A:';
      break;
    case 'plan':
      header = 'P:';
      break;
  }
  
  // Apply telegraphic style formatting
  let formattedContent = content;
  
  // For subjective sections, enhance with clinical phrasing
  if (sectionType === 'subjective') {
    formattedContent = formattedContent
      .replace(/Patient reports/gi, 'Pt reports')
      .replace(/Patient states/gi, 'Pt states')
      .replace(/Patient complains of/gi, 'Pt c/o')
      .replace(/Patient denies/gi, 'Pt denies');
  }
  
  // For objective sections, add physical exam abbreviations
  if (sectionType === 'objective') {
    formattedContent = formattedContent
      .replace(/Lungs clear to auscultation/gi, 'Lungs CTA')
      .replace(/Heart rate and rhythm regular/gi, 'HR and rhythm regular')
      .replace(/Blood pressure/gi, 'BP')
      .replace(/Abdomen soft, non-tender/gi, 'Abd soft, NT')
      .replace(/Alert and oriented/gi, 'A&O');
  }
  
  // For assessment sections, add abbreviated terminology
  if (sectionType === 'assessment') {
    formattedContent = formattedContent
      .replace(/Diagnosis/gi, 'Dx')
      .replace(/History of/gi, 'h/o')
      .replace(/Status post/gi, 's/p');
  }
  
  // For plan sections, add plan abbreviations
  if (sectionType === 'plan') {
    formattedContent = formattedContent
      .replace(/Follow up/gi, 'F/u')
      .replace(/Continue/gi, 'Cont')
      .replace(/Prescription/gi, 'Rx')
      .replace(/Treatment/gi, 'Tx');
  }
  
  return `${header}\n${applyMedicalShorthand(formattedContent)}`;
}

// Format a full SOAP note with all sections
export function formatSOAPNote(subjective: string, objective: string, assessment: string, plan: string): string {
  return [
    formatClinicalSection('subjective', subjective),
    formatClinicalSection('objective', objective),
    formatClinicalSection('assessment', assessment),
    formatClinicalSection('plan', plan)
  ].join('\n\n');
}

// Generate telegraphic statements commonly used in clinical documentation
export function generateTelegraphicStatement(finding: string, isPositive: boolean = true): string {
  if (isPositive) {
    const positiveFormats = [
      `Pt c/o ${finding}`,
      `Pt reports ${finding}`,
      `Presents with ${finding}`,
      `${finding} present`,
      `Endorses ${finding}`
    ];
    return positiveFormats[Math.floor(Math.random() * positiveFormats.length)];
  } else {
    const negativeFormats = [
      `Denies ${finding}`,
      `No c/o ${finding}`,
      `(-) ${finding}`,
      `${finding} absent`,
      `${finding} not present`
    ];
    return negativeFormats[Math.floor(Math.random() * negativeFormats.length)];
  }
}
