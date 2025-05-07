import { Patient, Condition, MedicationStatement, Observation, Encounter, DocumentReference } from 'fhir/r4';

/**
 * Utility for extracting and analyzing detailed clinical data from FHIR resources
 */
export class FhirDataExtractor {
  /**
   * Extract detailed patient health history from FHIR resources
   */
  static extractPatientContext(
    patient: Patient, 
    conditions: Condition[] = [], 
    medications: MedicationStatement[] = [],
    labs: Observation[] = [],
    encounters: Encounter[] = []
  ) {
    // Basic patient demographics
    const patientInfo = {
      name: this.getPatientName(patient),
      gender: patient.gender || 'unknown',
      age: this.calculateAge(patient.birthDate),
      conditions: this.categorizeConditions(conditions),
      medications: this.formatMedications(medications),
      recentLabs: this.formatLabResults(labs),
      encounterHistory: this.processEncounters(encounters),
      clinicalProfile: {
        hasHeartFailure: false,
        hasDiabetes: false,
        hasHypertension: false,
        chronicConditions: [],
        acuteConditions: []
      }
    };

    // Build clinical profile
    patientInfo.clinicalProfile = this.buildClinicalProfile(conditions, medications);
    
    return patientInfo;
  }

  /**
   * Get formatted patient name
   */
  private static getPatientName(patient: Patient): string {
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
  private static calculateAge(birthDate?: string): number | null {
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

  /**
   * Organize conditions by type and status
   */
  private static categorizeConditions(conditions: Condition[]): any {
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
  private static getConditionDisplay(condition: Condition): string {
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
  private static isChronicCondition(condition: Condition): boolean {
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

  /**
   * Format medications with dosing information
   */
  private static formatMedications(medications: MedicationStatement[]): any {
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
  private static extractDoseQuantity(dosage: any): string {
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

  /**
   * Format lab results for note generation
   */
  private static formatLabResults(labs: Observation[]): any {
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

  /**
   * Process encounters for chronological context
   */
  private static processEncounters(encounters: Encounter[]): any {
    const sortedEncounters = [...encounters].sort((a, b) => {
      const dateA = a.period?.start ? new Date(a.period.start).getTime() : 0;
      const dateB = b.period?.start ? new Date(b.period.start).getTime() : 0;
      return dateB - dateA; // Most recent first
    });
    
    return {
      recent: sortedEncounters.slice(0, 5).map(e => this.formatEncounter(e)),
      all: sortedEncounters.map(e => this.formatEncounter(e)),
      mostRecent: sortedEncounters.length > 0 ? this.formatEncounter(sortedEncounters[0]) : null,
      byType: this.groupEncountersByType(sortedEncounters)
    };
  }

  /**
   * Format encounter for readability
   */
  private static formatEncounter(encounter: Encounter): any {
    return {
      type: encounter.type?.[0]?.coding?.[0]?.display || 'Unspecified visit',
      date: encounter.period?.start ? new Date(encounter.period.start).toLocaleDateString() : 'Unknown date',
      location: encounter.location?.[0]?.location?.display || 'Unknown location',
      reason: encounter.reasonCode?.[0]?.text || '',
      id: encounter.id,
      class: encounter.class?.code || '',
      raw: encounter
    };
  }

  /**
   * Group encounters by type
   */
  private static groupEncountersByType(encounters: Encounter[]): Record<string, any[]> {
    const grouped: Record<string, any[]> = {};
    
    encounters.forEach(encounter => {
      const encType = encounter.type?.[0]?.coding?.[0]?.display || 'Other';
      if (!grouped[encType]) {
        grouped[encType] = [];
      }
      grouped[encType].push(this.formatEncounter(encounter));
    });
    
    return grouped;
  }

  /**
   * Build detailed clinical profile with condition-specific details
   */
  private static buildClinicalProfile(conditions: Condition[], medications: MedicationStatement[]): any {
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
      if (this.isChronicCondition(condition)) {
        profile.chronicConditions.push(this.getConditionDisplay(condition));
      } else {
        profile.acuteConditions.push(this.getConditionDisplay(condition));
      }
    });
    
    return profile;
  }

  /**
   * Extract NYHA class from heart failure condition
   */
  private static extractNYHAClass(condition: Condition): string | null {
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
  private static extractCKDStage(condition: Condition): string | null {
    const text = condition.code?.text || '';
    const regex = /stage\s+([1-5])/i;
    const match = text.match(regex);
    
    if (match) {
      return match[1];
    }
    
    return null;
  }
}
