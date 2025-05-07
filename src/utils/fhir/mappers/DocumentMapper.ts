
import { DocumentReference } from 'fhir/r4';
import { BaseFhirMapper } from '../base/BaseFhirMapper';

/**
 * Mapper for FHIR DocumentReference resources
 */
export class DocumentMapper extends BaseFhirMapper {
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
}
