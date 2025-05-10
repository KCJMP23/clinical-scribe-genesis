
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
