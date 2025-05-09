
import { applyMedicalShorthand } from './shorthand';

/**
 * Format a medication list with proper abbreviations
 */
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

/**
 * Format clinical note sections with proper abbreviations and telegraphic style
 */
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

/**
 * Format a full SOAP note with all sections
 */
export function formatSOAPNote(subjective: string, objective: string, assessment: string, plan: string): string {
  return [
    formatClinicalSection('subjective', subjective),
    formatClinicalSection('objective', objective),
    formatClinicalSection('assessment', assessment),
    formatClinicalSection('plan', plan)
  ].join('\n\n');
}
