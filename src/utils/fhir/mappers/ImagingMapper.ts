
import { ImagingStudy } from 'fhir/r4';
import { BaseFhirMapper } from '../base/BaseFhirMapper';

export class ImagingMapper extends BaseFhirMapper {
  /**
   * Maps imaging data from our database model to a FHIR ImagingStudy resource
   */
  static mapImaging(imaging: any, patientId: string): ImagingStudy {
    const now = new Date().toISOString();
    
    return {
      resourceType: 'ImagingStudy',
      id: imaging.id,
      status: 'available',
      subject: {
        reference: `Patient/${patientId}`,
      },
      started: imaging.performed_date || now,
      description: imaging.description || '',
      series: [
        {
          uid: `series-${imaging.id}`,
          number: 1,
          modality: {
            system: 'http://dicom.nema.org/resources/ontology/DCM',
            code: this.mapModalityCode(imaging.type)
          },
          description: imaging.description,
          bodySite: {
            system: 'http://snomed.info/sct',
            code: '38266002',
            display: this.mapBodySite(imaging.description)
          },
          instance: [
            {
              uid: `instance-${imaging.id}`,
              number: 1,
              sopClass: {
                system: 'urn:ietf:rfc:3986',
                code: '1.2.840.10008.5.1.4.1.1.2'
              }
            }
          ]
        }
      ]
    };
  }
  
  private static mapModalityCode(type: string): string {
    // Map imaging type to DICOM modality code
    switch (type?.toLowerCase()) {
      case 'x-ray':
        return 'DX';
      case 'ct':
      case 'cat scan':
        return 'CT';
      case 'mri':
        return 'MR';
      case 'ultrasound':
        return 'US';
      case 'pet':
        return 'PT';
      default:
        return 'OT'; // Other
    }
  }
  
  private static mapBodySite(description: string): string {
    // Mock function for mapping description to body site
    // In a real system, this would use NLP or structured data
    if (!description) return '38266002'; // Body structure
    
    const lowerDesc = description.toLowerCase();
    if (lowerDesc.includes('chest')) return '51185008'; // Chest structure
    if (lowerDesc.includes('head')) return '69536005'; // Head structure
    if (lowerDesc.includes('abdomen')) return '818981001'; // Abdomen
    if (lowerDesc.includes('spine')) return '421060004'; // Spine structure
    
    return '38266002'; // Default to body structure
  }
}
