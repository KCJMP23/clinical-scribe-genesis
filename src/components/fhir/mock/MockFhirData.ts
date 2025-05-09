
// Mock FHIR resources for demonstration purposes
export const getMockResourcesList = (patientId?: string) => [
  { resourceType: 'Patient', id: patientId || 'example-patient-1', display: 'John Smith' },
  { resourceType: 'Condition', id: 'example-condition-1', display: 'Type 2 diabetes' },
  { resourceType: 'Observation', id: 'example-observation-1', display: 'Blood glucose' },
  { resourceType: 'MedicationStatement', id: 'example-medication-1', display: 'Metformin 500mg' },
  { resourceType: 'DiagnosticReport', id: 'example-report-1', display: 'Comprehensive metabolic panel' },
];

// Mock function to get resource details
export const getMockResourceDetails = (type: string, id: string, patientId?: string) => {
  // Mock FHIR resources based on type
  switch (type) {
    case 'Patient':
      return {
        resourceType: "Patient",
        id: id,
        meta: {
          versionId: "1",
          lastUpdated: "2023-06-15T10:30:00Z"
        },
        text: {
          status: "generated",
          div: "<div>John Smith</div>"
        },
        identifier: [
          {
            use: "official",
            system: "http://example.org/mrn",
            value: "123456"
          }
        ],
        active: true,
        name: [
          {
            use: "official",
            family: "Smith",
            given: ["John", "Edward"]
          }
        ],
        gender: "male",
        birthDate: "1974-12-25"
      };
    case 'Condition':
      return {
        resourceType: "Condition",
        id: id,
        clinicalStatus: {
          coding: [
            {
              system: "http://terminology.hl7.org/CodeSystem/condition-clinical",
              code: "active",
              display: "Active"
            }
          ]
        },
        code: {
          coding: [
            {
              system: "http://snomed.info/sct",
              code: "44054006",
              display: "Type 2 diabetes mellitus"
            }
          ],
          text: "Type 2 diabetes mellitus"
        },
        subject: {
          reference: `Patient/${patientId || 'example-patient-1'}`
        }
      };
    case 'Observation':
      return {
        resourceType: "Observation",
        id: id,
        status: "final",
        code: {
          coding: [
            {
              system: "http://loinc.org",
              code: "15074-8",
              display: "Glucose [Moles/volume] in Blood"
            }
          ]
        },
        subject: {
          reference: `Patient/${patientId || 'example-patient-1'}`
        },
        valueQuantity: {
          value: 6.3,
          unit: "mmol/l",
          system: "http://unitsofmeasure.org",
          code: "mmol/L"
        }
      };
    default:
      return {
        resourceType: type,
        id: id,
        subject: {
          reference: `Patient/${patientId || 'example-patient-1'}`
        }
      };
  }
};
