
import { Condition } from 'fhir/r4';
import { BaseFhirMapper } from '../base/BaseFhirMapper';

/**
 * Mapper for FHIR Condition resources
 */
export class ConditionMapper extends BaseFhirMapper {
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
}
