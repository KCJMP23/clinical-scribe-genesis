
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
  "vs": "vital signs",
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
  "yo": "year old"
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
    "Alert, oriented, and cooperative"
  ],
  "followUp": [
    "F/u in 2 weeks",
    "RTC in 3 months",
    "Return to clinic PRN",
    "Schedule f/u appointment in 4-6 weeks"
  ],
  "medicationInstructions": [
    "Take PO q.d. with food",
    "Take PO BID on empty stomach",
    "Administer PRN for pain",
    "Continue current med regimen"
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
      // Add PO if administration route is not specified
      if (!med.includes(' PO ') && !med.includes(' IV ') && !med.includes(' IM ')) {
        return med.replace(/(\d+\s*mg|\d+\s*mcg)/, '$1 PO');
      }
      return med;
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
  
  return `${header}\n${content}`;
}
