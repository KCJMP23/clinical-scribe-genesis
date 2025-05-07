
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
   * Maps an encounter from our database to FHIR Encounter resource
   */
  static mapEncounter(encounterData: any, patientId: string): Encounter {
    return {
      resourceType: 'Encounter',
      id: encounterData.id,
      status: encounterData.status || 'finished',
      class: {
        system: 'http://terminology.hl7.org/CodeSystem/v3-ActCode',
        code: encounterData.encounter_type || 'AMB',
        display: this.getEncounterClassDisplay(encounterData.encounter_type || 'AMB')
      },
      subject: {
        reference: `Patient/${patientId}`
      },
      period: {
        start: encounterData.start_date,
        end: encounterData.end_date
      },
      location: encounterData.location ? [
        {
          location: {
            display: encounterData.location
          }
        }
      ] : undefined
    };
  }
  
  /**
   * Get display text for encounter class code
   */
  private static getEncounterClassDisplay(code: string): string {
    const classMap: Record<string, string> = {
      'AMB': 'Ambulatory',
      'EMER': 'Emergency',
      'IMP': 'Inpatient',
      'ACUTE': 'Inpatient Acute',
      'NONAC': 'Inpatient Non-Acute',
      'OBSENC': 'Observation Encounter',
      'PRENC': 'Pre-admission',
      'SS': 'Short Stay',
      'VR': 'Virtual'
    };
    
    return classMap[code] || 'Other';
  }

  /**
   * Maps a medical note to a FHIR DocumentReference resource
   */
  static mapNote(noteData: any, patientId: string): DocumentReference {
    // Map note types to LOINC codes where possible
    const loincCode = this.getNoteTypeLoincCode(noteData.type);
    
    return {
      resourceType: 'DocumentReference',
      id: noteData.id,
      status: 'current',
      type: {
        coding: loincCode ? [
          {
            system: 'http://loinc.org',
            code: loincCode.code,
            display: loincCode.display
          }
        ] : undefined,
        text: noteData.type
      },
      category: [
        {
          coding: [
            {
              system: 'http://loinc.org',
              code: '18842-5',
              display: 'Discharge summary'
            }
          ]
        }
      ],
      subject: {
        reference: `Patient/${patientId}`
      },
      date: noteData.created_at,
      author: noteData.author_id ? [
        {
          reference: `Practitioner/${noteData.author_id}`
        }
      ] : undefined,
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
   * Map note types to LOINC codes
   */
  private static getNoteTypeLoincCode(noteType: string): { code: string, display: string } | null {
    const typeMap: Record<string, { code: string, display: string }> = {
      'SOAP Note': { code: '34109-9', display: 'Outpatient Note' },
      'Progress Note': { code: '11506-3', display: 'Progress note' },
      'H&P': { code: '34117-2', display: 'History and physical note' },
      'Discharge Summary': { code: '18842-5', display: 'Discharge summary' },
      'Radiology Report': { code: '68604-8', display: 'Radiology Report' },
      'Operative Report': { code: '11504-8', display: 'Surgical operation note' },
      'Consultation Note': { code: '11488-4', display: 'Consultation note' },
      'Echocardiogram Report': { code: '18745-0', display: 'Cardiac Echo study' },
      'Pathology Report': { code: '11526-1', display: 'Pathology report' },
      'Emergency Department Note': { code: '18761-7', display: 'ED Note' },
      'Neurology Consult': { code: '11488-4', display: 'Neurology Consultation note' }
    };
    
    return typeMap[noteType] || null;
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
    notes: any[] = [],
    encounters: any[] = []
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
    
    // Add encounters
    encounters.forEach(encounter => {
      entries.push({
        fullUrl: `urn:uuid:${encounter.id}`,
        resource: this.mapEncounter(encounter, patientData.id)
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
