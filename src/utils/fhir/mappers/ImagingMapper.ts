
import { ImagingStudy } from 'fhir/r4';
import { BaseFhirMapper } from '../base/BaseFhirMapper';

/**
 * Mapper for FHIR Imaging resources
 */
export class ImagingMapper extends BaseFhirMapper {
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
}
