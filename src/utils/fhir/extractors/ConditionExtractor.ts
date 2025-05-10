
import { Condition } from 'fhir/r4';

/**
 * Utility for extracting condition information
 */
export class ConditionExtractor {
  /**
   * Organize conditions by type and status
   */
  static categorizeConditions(conditions: Condition[]): any {
    const categorized = {
      active: [],
      resolved: [],
      byBodySystem: {},
      chronic: [],
      acute: [],
      all: []
    };
    
    conditions.forEach(condition => {
      const display = this.getConditionDisplay(condition);
      categorized.all.push(display);
      
      // Categorize by status
      const status = condition.clinicalStatus?.coding?.[0]?.code || 'unknown';
      if (status === 'active') {
        categorized.active.push(display);
      } else if (status === 'resolved') {
        categorized.resolved.push(display);
      }
      
      // Categorize by chronicity
      if (this.isChronicCondition(condition)) {
        categorized.chronic.push(display);
      } else {
        categorized.acute.push(display);
      }
      
      // Categorize by body system
      const bodySystem = condition.category?.[0]?.coding?.[0]?.display || 'Other';
      if (!categorized.byBodySystem[bodySystem]) {
        categorized.byBodySystem[bodySystem] = [];
      }
      categorized.byBodySystem[bodySystem].push(display);
    });
    
    return categorized;
  }

  /**
   * Get formatted condition display text
   */
  static getConditionDisplay(condition: Condition): string {
    const text = condition.code?.text || 
                condition.code?.coding?.[0]?.display || 
                'Unspecified condition';
                
    const status = condition.clinicalStatus?.coding?.[0]?.code || 'unknown';
    const onsetDate = condition.onsetDateTime ? 
                     new Date(condition.onsetDateTime).toLocaleDateString() : '';
                     
    return onsetDate ? 
           `${text} (since ${onsetDate})` : 
           `${text} (${status})`;
  }

  /**
   * Determine if a condition is likely chronic
   */
  static isChronicCondition(condition: Condition): boolean {
    // Look for chronic keywords in condition code
    const condText = condition.code?.text?.toLowerCase() || '';
    const chronicKeywords = ['chronic', 'long-term', 'persistent', 'ongoing'];
    
    if (chronicKeywords.some(keyword => condText.includes(keyword))) {
      return true;
    }
    
    // Check for common chronic conditions
    const chronicConditions = [
      'diabetes', 'hypertension', 'copd', 'asthma', 'heart failure',
      'coronary artery disease', 'arthritis', 'depression'
    ];
    
    return chronicConditions.some(cc => condText.includes(cc));
  }
}
