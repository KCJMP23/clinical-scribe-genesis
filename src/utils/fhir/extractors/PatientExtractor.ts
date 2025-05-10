
import { Patient } from 'fhir/r4';

/**
 * Utility for extracting patient information
 */
export class PatientExtractor {
  /**
   * Get formatted patient name
   */
  static getPatientName(patient: Patient): string {
    if (!patient.name || patient.name.length === 0) {
      return 'Unknown Patient';
    }
    
    const name = patient.name[0];
    const given = name.given ? name.given.join(' ') : '';
    const family = name.family || '';
    
    return `${given} ${family}`.trim();
  }

  /**
   * Calculate patient age from birthdate
   */
  static calculateAge(birthDate?: string): number | null {
    if (!birthDate) return null;
    
    const today = new Date();
    const dob = new Date(birthDate);
    let age = today.getFullYear() - dob.getFullYear();
    const monthDiff = today.getMonth() - dob.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
      age--;
    }
    
    return age;
  }
}
