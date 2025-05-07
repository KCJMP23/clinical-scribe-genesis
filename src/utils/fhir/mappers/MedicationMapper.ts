
import { MedicationStatement } from 'fhir/r4';
import { BaseFhirMapper } from '../base/BaseFhirMapper';

/**
 * Mapper for FHIR Medication resources
 */
export class MedicationMapper extends BaseFhirMapper {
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
}
