
import { Patient, Condition, MedicationStatement, Observation, Encounter } from 'fhir/r4';
import { PatientExtractor } from './extractors/PatientExtractor';
import { ConditionExtractor } from './extractors/ConditionExtractor';
import { MedicationExtractor } from './extractors/MedicationExtractor';
import { ObservationExtractor } from './extractors/ObservationExtractor';
import { EncounterExtractor } from './extractors/EncounterExtractor';
import { ClinicalProfileBuilder } from './extractors/ClinicalProfileBuilder';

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
      name: PatientExtractor.getPatientName(patient),
      gender: patient.gender || 'unknown',
      age: PatientExtractor.calculateAge(patient.birthDate),
      conditions: ConditionExtractor.categorizeConditions(conditions),
      medications: MedicationExtractor.formatMedications(medications),
      recentLabs: ObservationExtractor.formatLabResults(labs),
      encounterHistory: EncounterExtractor.processEncounters(encounters),
      clinicalProfile: {
        hasHeartFailure: false,
        hasDiabetes: false,
        hasHypertension: false,
        chronicConditions: [],
        acuteConditions: []
      }
    };

    // Build clinical profile
    patientInfo.clinicalProfile = ClinicalProfileBuilder.buildClinicalProfile(conditions, medications);
    
    return patientInfo;
  }
}
