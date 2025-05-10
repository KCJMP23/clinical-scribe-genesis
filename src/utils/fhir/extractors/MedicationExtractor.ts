
import { MedicationStatement } from 'fhir/r4';

/**
 * Utility for extracting medication information
 */
export class MedicationExtractor {
  /**
   * Format medications with dosing information
   */
  static formatMedications(medications: MedicationStatement[]): any {
    const formatted = {
      active: [],
      withDosage: [],
      byClass: {},
      all: []
    };
    
    medications.forEach(med => {
      const medName = med.medicationCodeableConcept?.text || 
                    med.medicationCodeableConcept?.coding?.[0]?.display || 
                    'Unspecified medication';
      
      // Get dosage instructions if available
      const dosage = med.dosage?.[0];
      const doseText = dosage?.text || '';
      const route = dosage?.route?.coding?.[0]?.display || '';
      const timing = dosage?.timing?.code?.text || '';
      
      // Format full medication string with dosing information
      let fullMedText = medName;
      
      if (dosage) {
        const dose = this.extractDoseQuantity(dosage);
        if (dose) fullMedText += ` ${dose}`;
        if (route) fullMedText += ` ${route}`;
        if (timing) fullMedText += ` ${timing}`;
        else if (doseText) fullMedText += ` ${doseText}`;
      }
      
      formatted.all.push(fullMedText);
      
      // Check if medication has dosage info
      if (doseText || route || timing) {
        formatted.withDosage.push(fullMedText);
      }
      
      // Check if medication is active
      if (med.status === 'active') {
        formatted.active.push(fullMedText);
      }
      
      // Categorize by medication class
      const medClass = med.category?.coding?.[0]?.display || 'Other';
      if (!formatted.byClass[medClass]) {
        formatted.byClass[medClass] = [];
      }
      formatted.byClass[medClass].push(fullMedText);
    });
    
    return formatted;
  }

  /**
   * Extract dose quantity from dosage instruction
   */
  static extractDoseQuantity(dosage: any): string {
    if (!dosage.doseAndRate || dosage.doseAndRate.length === 0) {
      return '';
    }
    
    const doseAndRate = dosage.doseAndRate[0];
    if (doseAndRate.doseQuantity) {
      const value = doseAndRate.doseQuantity.value;
      const unit = doseAndRate.doseQuantity.unit || '';
      
      if (value !== undefined) {
        return `${value}${unit}`;
      }
    }
    
    return '';
  }
}
