import { Condition, MedicationStatement } from 'fhir/r4';
import { ConditionExtractor } from './ConditionExtractor';

/**
 * Utility for building clinical profiles from FHIR resources
 */
export class ClinicalProfileBuilder {
  /**
   * Build detailed clinical profile with condition-specific details
   */
  static buildClinicalProfile(conditions: Condition[], medications: MedicationStatement[]): any {
    const profile = {
      hasHeartFailure: false,
      heartFailureClass: null as string | null,
      hasDiabetes: false,
      diabetesType: null as string | null,
      hasHypertension: false,
      hasCoronaryArteryDisease: false,
      hasStroke: false,
      hasChronicKidneyDisease: false,
      ckdStage: null as string | null,
      chronicConditions: [] as string[],
      acuteConditions: [] as string[]
    };
    
    // Check for specific conditions
    conditions.forEach(condition => {
      const conditionText = condition.code?.text?.toLowerCase() || '';
      const conditionCodes = condition.code?.coding || [];
      
      // Heart failure detection and classification
      if (conditionText.includes('heart failure') || 
          conditionCodes.some(code => code.code === '84114007')) {
        profile.hasHeartFailure = true;
        
        // Look for NYHA classification
        const nyhaClass = this.extractNYHAClass(condition);
        if (nyhaClass) profile.heartFailureClass = nyhaClass;
      }
      
      // Diabetes detection and classification
      if (conditionText.includes('diabetes') || 
          conditionCodes.some(code => ['44054006', '73211009'].includes(code.code || ''))) {
        profile.hasDiabetes = true;
        
        if (conditionText.includes('type 1')) profile.diabetesType = 'Type 1';
        else if (conditionText.includes('type 2')) profile.diabetesType = 'Type 2';
        else if (conditionText.includes('gestational')) profile.diabetesType = 'Gestational';
      }
      
      // Other common conditions
      if (conditionText.includes('hypertension') || conditionText.includes('high blood pressure')) {
        profile.hasHypertension = true;
      }
      
      if (conditionText.includes('coronary artery disease') || conditionText.includes('cad')) {
        profile.hasCoronaryArteryDisease = true;
      }
      
      if (conditionText.includes('stroke') || conditionText.includes('cerebrovascular accident')) {
        profile.hasStroke = true;
      }
      
      if (conditionText.includes('chronic kidney disease') || conditionText.includes('ckd')) {
        profile.hasChronicKidneyDisease = true;
        
        // Extract CKD stage
        const ckdStage = this.extractCKDStage(condition);
        if (ckdStage) profile.ckdStage = ckdStage;
      }
      
      // Build chronic vs acute lists
      if (ConditionExtractor.isChronicCondition(condition)) {
        profile.chronicConditions.push(ConditionExtractor.getConditionDisplay(condition));
      } else {
        profile.acuteConditions.push(ConditionExtractor.getConditionDisplay(condition));
      }
    });
    
    return profile;
  }

  /**
   * Extract NYHA class from heart failure condition
   */
  static extractNYHAClass(condition: Condition): string | null {
    const text = condition.code?.text || '';
    const regex = /nyha\s+(class\s+)?(i{1,4}|[1-4])/i;
    const match = text.match(regex);
    
    if (match) {
      const classValue = match[2].toLowerCase();
      if (classValue === 'i' || classValue === '1') return 'I';
      if (classValue === 'ii' || classValue === '2') return 'II';
      if (classValue === 'iii' || classValue === '3') return 'III';
      if (classValue === 'iv' || classValue === '4') return 'IV';
    }
    
    return null;
  }

  /**
   * Extract CKD stage from chronic kidney disease condition
   */
  static extractCKDStage(condition: Condition): string | null {
    const text = condition.code?.text || '';
    const regex = /stage\s+([1-5])/i;
    const match = text.match(regex);
    
    if (match) {
      return match[1];
    }
    
    return null;
  }
}
