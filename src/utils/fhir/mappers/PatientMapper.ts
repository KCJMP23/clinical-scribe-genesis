
import { Patient } from 'fhir/r4';
import { BaseFhirMapper } from '../base/BaseFhirMapper';

/**
 * Mapper for FHIR Patient resources
 */
export class PatientMapper extends BaseFhirMapper {
  /**
   * Maps a patient from our database model to a FHIR Patient resource
   */
  static mapPatient(patientData: any): Patient {
    return {
      resourceType: 'Patient',
      id: patientData.id,
      identifier: [
        {
          system: 'urn:oid:1.2.36.146.595.217.0.1',
          value: patientData.mrn
        }
      ],
      active: true,
      name: [
        {
          use: 'official',
          family: patientData.last_name,
          given: [patientData.first_name]
        }
      ],
      gender: patientData.gender.toLowerCase() as 'male' | 'female' | 'other' | 'unknown',
      birthDate: patientData.date_of_birth,
    };
  }
}
