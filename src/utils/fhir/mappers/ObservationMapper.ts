
import { Observation } from 'fhir/r4';
import { BaseFhirMapper } from '../base/BaseFhirMapper';

/**
 * Mapper for FHIR Observation resources
 */
export class ObservationMapper extends BaseFhirMapper {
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
}
