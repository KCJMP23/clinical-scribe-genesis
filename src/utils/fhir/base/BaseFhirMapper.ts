
import { Bundle, BundleEntry } from 'fhir/r4';

/**
 * Base class for FHIR resource mappers
 */
export abstract class BaseFhirMapper {
  /**
   * Helper method to get display text for encounter class code
   */
  protected static getEncounterClassDisplay(code: string): string {
    const classMap: Record<string, string> = {
      'AMB': 'Ambulatory',
      'EMER': 'Emergency',
      'IMP': 'Inpatient',
      'ACUTE': 'Inpatient Acute',
      'NONAC': 'Inpatient Non-Acute',
      'OBSENC': 'Observation Encounter',
      'PRENC': 'Pre-admission',
      'SS': 'Short Stay',
      'VR': 'Virtual'
    };
    
    return classMap[code] || 'Other';
  }

  /**
   * Map note types to LOINC codes
   */
  protected static getNoteTypeLoincCode(noteType: string): { code: string, display: string } | null {
    const typeMap: Record<string, { code: string, display: string }> = {
      'SOAP Note': { code: '34109-9', display: 'Outpatient Note' },
      'Progress Note': { code: '11506-3', display: 'Progress note' },
      'H&P': { code: '34117-2', display: 'History and physical note' },
      'Discharge Summary': { code: '18842-5', display: 'Discharge summary' },
      'Radiology Report': { code: '68604-8', display: 'Radiology Report' },
      'Operative Report': { code: '11504-8', display: 'Surgical operation note' },
      'Consultation Note': { code: '11488-4', display: 'Consultation note' },
      'Echocardiogram Report': { code: '18745-0', display: 'Cardiac Echo study' },
      'Pathology Report': { code: '11526-1', display: 'Pathology report' },
      'Emergency Department Note': { code: '18761-7', display: 'ED Note' },
      'Neurology Consult': { code: '11488-4', display: 'Neurology Consultation note' }
    };
    
    return typeMap[noteType] || null;
  }
}
