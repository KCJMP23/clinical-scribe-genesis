
import { 
  Patient, 
  Condition, 
  Observation, 
  MedicationStatement, 
  ImagingStudy, 
  DocumentReference,
  Bundle,
  BundleEntry,
  Encounter
} from 'fhir/r4';

import { PatientMapper } from './mappers/PatientMapper';
import { ConditionMapper } from './mappers/ConditionMapper';
import { ObservationMapper } from './mappers/ObservationMapper';
import { MedicationMapper } from './mappers/MedicationMapper';
import { ImagingMapper } from './mappers/ImagingMapper';
import { EncounterMapper } from './mappers/EncounterMapper';
import { DocumentMapper } from './mappers/DocumentMapper';
import { BundleMapper } from './mappers/BundleMapper';

/**
 * Utility class for mapping internal data models to FHIR resources
 */
export class FhirMapper {
  // Re-export all mapper methods for backward compatibility

  /**
   * Maps a patient from our database model to a FHIR Patient resource
   */
  static mapPatient = PatientMapper.mapPatient;
  
  /**
   * Maps a condition from our database model to a FHIR Condition resource
   */
  static mapCondition = ConditionMapper.mapCondition;
  
  /**
   * Maps a lab result from our database model to a FHIR Observation resource
   */
  static mapLabToObservation = ObservationMapper.mapLabToObservation;
  
  /**
   * Maps a medication from our database model to a FHIR MedicationStatement resource
   */
  static mapMedication = MedicationMapper.mapMedication;
  
  /**
   * Maps imaging data from our database model to a FHIR ImagingStudy resource
   */
  static mapImaging = ImagingMapper.mapImaging;
  
  /**
   * Maps an encounter from our database to FHIR Encounter resource
   */
  static mapEncounter = EncounterMapper.mapEncounter;
  
  /**
   * Maps a medical note to a FHIR DocumentReference resource
   */
  static mapNote = DocumentMapper.mapNote;
  
  /**
   * Creates a FHIR Bundle containing patient data and related resources
   */
  static createPatientBundle = BundleMapper.createPatientBundle;
  
  // Private methods moved to base class
}
