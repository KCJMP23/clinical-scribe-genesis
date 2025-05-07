
import { 
  Patient, 
  Condition, 
  Observation, 
  MedicationStatement, 
  ImagingStudy, 
  DocumentReference,
  Bundle,
  BundleEntry
} from 'fhir/r4';

/**
 * Utility class for mapping internal data models to FHIR resources
 */
export class FhirMapper {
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

  /**
   * Maps a condition from our database model to a FHIR Condition resource
   */
  static mapCondition(conditionData: any, patientId: string): Condition {
    return {
      resourceType: 'Condition',
      id: conditionData.id,
      subject: {
        reference: `Patient/${patientId}`
      },
      clinicalStatus: {
        coding: [
          {
            system: 'http://terminology.hl7.org/CodeSystem/condition-clinical',
            code: conditionData.status.toLowerCase(),
            display: conditionData.status
          }
        ]
      },
      code: {
        text: conditionData.name
      },
      onsetDateTime: conditionData.onset_date,
      recordedDate: conditionData.created_at
    };
  }

  /**
   * Maps a lab result from our database model to a FHIR Observation resource
   */
  static mapLabToObservation(labData: any, patientId: string): Observation {
    return {
      resourceType: 'Observation',
      id: labData.id,
      status: 'final',
      category: [
        {
          coding: [
            {
              system: 'http://terminology.hl7.org/CodeSystem/observation-category',
              code: 'laboratory',
              display: 'Laboratory'
            }
          ]
        }
      ],
      code: {
        text: labData.test_name
      },
      subject: {
        reference: `Patient/${patientId}`
      },
      effectiveDateTime: labData.test_date,
      valueString: labData.result,
      referenceRange: labData.reference_range ? [
        {
          text: labData.reference_range
        }
      ] : undefined
    };
  }

  /**
   * Maps a medication from our database model to a FHIR MedicationStatement resource
   */
  static mapMedication(medicationData: any, patientId: string): MedicationStatement {
    return {
      resourceType: 'MedicationStatement',
      id: medicationData.id,
      status: medicationData.active ? 'active' : 'completed',
      medicationCodeableConcept: {
        text: medicationData.name
      },
      subject: {
        reference: `Patient/${patientId}`
      },
      effectivePeriod: {
        start: medicationData.start_date,
        end: medicationData.end_date
      },
      dosage: [
        {
          text: `${medicationData.dosage} ${medicationData.frequency}`
        }
      ]
    };
  }

  /**
   * Maps imaging data from our database model to a FHIR ImagingStudy resource
   */
  static mapImaging(imagingData: any, patientId: string): ImagingStudy {
    return {
      resourceType: 'ImagingStudy',
      id: imagingData.id,
      status: 'available',
      subject: {
        reference: `Patient/${patientId}`
      },
      started: imagingData.performed_date,
      description: imagingData.description,
      series: [
        {
          uid: `${imagingData.id}-series`,
          description: imagingData.type,
          instance: [
            {
              uid: `${imagingData.id}-instance`,
              sopClass: {
                system: 'urn:ietf:rfc:3986',
                code: 'urn:oid:1.2.840.10008.5.1.4.1.1.1',
              }
            }
          ]
        }
      ]
    };
  }

  /**
   * Maps a medical note to a FHIR DocumentReference resource
   */
  static mapNote(noteData: any, patientId: string): DocumentReference {
    return {
      resourceType: 'DocumentReference',
      id: noteData.id,
      status: 'current',
      type: {
        text: noteData.type
      },
      subject: {
        reference: `Patient/${patientId}`
      },
      date: noteData.created_at,
      content: [
        {
          attachment: {
            contentType: 'text/plain',
            data: Buffer.from(noteData.content).toString('base64'),
            title: noteData.title
          }
        }
      ]
    };
  }

  /**
   * Creates a FHIR Bundle containing patient data and related resources
   */
  static createPatientBundle(
    patientData: any, 
    conditions: any[] = [], 
    medications: any[] = [], 
    labs: any[] = [],
    imaging: any[] = [],
    notes: any[] = []
  ): Bundle {
    const entries: BundleEntry[] = [];
    
    // Add patient
    const patientResource = this.mapPatient(patientData);
    entries.push({
      fullUrl: `urn:uuid:${patientData.id}`,
      resource: patientResource
    });
    
    // Add conditions
    conditions.forEach(condition => {
      entries.push({
        fullUrl: `urn:uuid:${condition.id}`,
        resource: this.mapCondition(condition, patientData.id)
      });
    });
    
    // Add medications
    medications.forEach(medication => {
      entries.push({
        fullUrl: `urn:uuid:${medication.id}`,
        resource: this.mapMedication(medication, patientData.id)
      });
    });
    
    // Add labs
    labs.forEach(lab => {
      entries.push({
        fullUrl: `urn:uuid:${lab.id}`,
        resource: this.mapLabToObservation(lab, patientData.id)
      });
    });
    
    // Add imaging
    imaging.forEach(img => {
      entries.push({
        fullUrl: `urn:uuid:${img.id}`,
        resource: this.mapImaging(img, patientData.id)
      });
    });
    
    // Add notes
    notes.forEach(note => {
      entries.push({
        fullUrl: `urn:uuid:${note.id}`,
        resource: this.mapNote(note, patientData.id)
      });
    });
    
    return {
      resourceType: 'Bundle',
      type: 'collection',
      entry: entries
    };
  }
}
