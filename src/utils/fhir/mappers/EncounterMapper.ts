
import { Encounter } from 'fhir/r4';
import { BaseFhirMapper } from '../base/BaseFhirMapper';

/**
 * Mapper for FHIR Encounter resources
 */
export class EncounterMapper extends BaseFhirMapper {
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
}
