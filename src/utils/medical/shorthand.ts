
import { clinicalPhrases } from './phrases';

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
 * Generate telegraphic statements commonly used in clinical documentation
 */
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
