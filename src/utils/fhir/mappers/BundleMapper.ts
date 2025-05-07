
import { Bundle, BundleEntry } from 'fhir/r4';
import { PatientMapper } from './PatientMapper';
import { ConditionMapper } from './ConditionMapper';
import { MedicationMapper } from './MedicationMapper';
import { ObservationMapper } from './ObservationMapper';
import { ImagingMapper } from './ImagingMapper';
import { DocumentMapper } from './DocumentMapper';
import { EncounterMapper } from './EncounterMapper';

/**
 * Mapper for FHIR Bundle resources
 */
export class BundleMapper {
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
    const patientResource = PatientMapper.mapPatient(patientData);
    entries.push({
      fullUrl: `urn:uuid:${patientData.id}`,
      resource: patientResource
    });
    
    // Add conditions
    conditions.forEach(condition => {
      entries.push({
        fullUrl: `urn:uuid:${condition.id}`,
        resource: ConditionMapper.mapCondition(condition, patientData.id)
      });
    });
    
    // Add medications
    medications.forEach(medication => {
      entries.push({
        fullUrl: `urn:uuid:${medication.id}`,
        resource: MedicationMapper.mapMedication(medication, patientData.id)
      });
    });
    
    // Add labs
    labs.forEach(lab => {
      entries.push({
        fullUrl: `urn:uuid:${lab.id}`,
        resource: ObservationMapper.mapLabToObservation(lab, patientData.id)
      });
    });
    
    // Add imaging
    imaging.forEach(img => {
      entries.push({
        fullUrl: `urn:uuid:${img.id}`,
        resource: ImagingMapper.mapImaging(img, patientData.id)
      });
    });
    
    // Add encounters
    encounters.forEach(encounter => {
      entries.push({
        fullUrl: `urn:uuid:${encounter.id}`,
        resource: EncounterMapper.mapEncounter(encounter, patientData.id)
      });
    });
    
    // Add notes
    notes.forEach(note => {
      entries.push({
        fullUrl: `urn:uuid:${note.id}`,
        resource: DocumentMapper.mapNote(note, patientData.id)
      });
    });
    
    return {
      resourceType: 'Bundle',
      type: 'collection',
      entry: entries
    };
  }
}
