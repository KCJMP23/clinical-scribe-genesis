
import { Observation } from 'fhir/r4';

/**
 * Utility for extracting observation information
 */
export class ObservationExtractor {
  /**
   * Format lab results for note generation
   */
  static formatLabResults(labs: Observation[]): any {
    const formatted = {
      recent: [],
      abnormal: [],
      byPanel: {},
      all: []
    };
    
    // Sort labs by date (newest first)
    const sortedLabs = [...labs].sort((a, b) => {
      const dateA = a.effectiveDateTime ? new Date(a.effectiveDateTime).getTime() : 0;
      const dateB = b.effectiveDateTime ? new Date(b.effectiveDateTime).getTime() : 0;
      return dateB - dateA;
    });
    
    // Only take the 10 most recent labs
    const recentLabs = sortedLabs.slice(0, 10);
    
    recentLabs.forEach(lab => {
      const labName = lab.code?.text || 
                    lab.code?.coding?.[0]?.display || 
                    'Unspecified test';
                    
      let value = '';
      if (lab.valueQuantity) {
        value = `${lab.valueQuantity.value} ${lab.valueQuantity.unit || ''}`;
      } else if (lab.valueString) {
        value = lab.valueString;
      } else if (lab.valueCodeableConcept) {
        value = lab.valueCodeableConcept.text || '';
      }
      
      const dateStr = lab.effectiveDateTime ? 
                    new Date(lab.effectiveDateTime).toLocaleDateString() : '';
                    
      const formattedLab = `${labName}: ${value}${dateStr ? ` (${dateStr})` : ''}`;
      
      formatted.all.push(formattedLab);
      formatted.recent.push(formattedLab);
      
      // Check if abnormal
      if (lab.interpretation && lab.interpretation.length > 0) {
        const interpretationCode = lab.interpretation[0].coding?.[0]?.code;
        if (interpretationCode && ['H', 'L', 'A', 'AA', 'HH', 'LL'].includes(interpretationCode)) {
          formatted.abnormal.push(formattedLab);
        }
      }
      
      // Categorize by panel
      const panel = lab.category?.[0]?.coding?.[0]?.display || 'Other';
      if (!formatted.byPanel[panel]) {
        formatted.byPanel[panel] = [];
      }
      formatted.byPanel[panel].push(formattedLab);
    });
    
    return formatted;
  }
}
