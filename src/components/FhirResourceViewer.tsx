
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { ExternalLink, FileJson, ArrowRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type FhirResourceType = 'Patient' | 'Observation' | 'Condition' | 'MedicationStatement' | 'DiagnosticReport';

interface FhirResourceViewerProps {
  resourceId?: string;
  resourceType?: FhirResourceType;
}

export function FhirResourceViewer({ resourceId, resourceType = 'Patient' }: FhirResourceViewerProps) {
  const [viewMode, setViewMode] = useState<'rendered' | 'raw'>('rendered');
  const { toast } = useToast();

  // Mock FHIR data
  const mockFhirData = {
    Patient: {
      resourceType: "Patient",
      id: resourceId || "patient-123",
      meta: {
        versionId: "1",
        lastUpdated: "2023-06-15T10:30:00Z"
      },
      text: {
        status: "generated",
        div: "<div xmlns='http://www.w3.org/1999/xhtml'>John Smith</div>"
      },
      identifier: [
        {
          use: "official",
          system: "http://hospital.org/mrn",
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
      birthDate: "1974-12-25",
      deceasedBoolean: false,
      address: [
        {
          use: "home",
          line: ["123 Main St"],
          city: "Anytown",
          state: "CA",
          postalCode: "12345",
          country: "USA"
        }
      ],
      telecom: [
        {
          system: "phone",
          value: "(555) 555-5555",
          use: "home"
        },
        {
          system: "email",
          value: "john.smith@example.com"
        }
      ],
      communication: [
        {
          language: {
            coding: [
              {
                system: "urn:ietf:bcp:47",
                code: "en",
                display: "English"
              }
            ],
            text: "English"
          },
          preferred: true
        }
      ]
    },
    Observation: {
      resourceType: "Observation",
      id: "obs-123",
      status: "final",
      category: [
        {
          coding: [
            {
              system: "http://terminology.hl7.org/CodeSystem/observation-category",
              code: "vital-signs",
              display: "Vital Signs"
            }
          ]
        }
      ],
      code: {
        coding: [
          {
            system: "http://loinc.org",
            code: "8867-4",
            display: "Heart rate"
          }
        ],
        text: "Heart rate"
      },
      subject: {
        reference: `Patient/${resourceId || "patient-123"}`
      },
      effectiveDateTime: "2023-06-15T08:30:00Z",
      issued: "2023-06-15T08:45:00Z",
      valueQuantity: {
        value: 80,
        unit: "beats/minute",
        system: "http://unitsofmeasure.org",
        code: "/min"
      }
    },
    Condition: {
      resourceType: "Condition",
      id: "cond-123",
      clinicalStatus: {
        coding: [
          {
            system: "http://terminology.hl7.org/CodeSystem/condition-clinical",
            code: "active",
            display: "Active"
          }
        ]
      },
      verificationStatus: {
        coding: [
          {
            system: "http://terminology.hl7.org/CodeSystem/condition-ver-status",
            code: "confirmed",
            display: "Confirmed"
          }
        ]
      },
      category: [
        {
          coding: [
            {
              system: "http://terminology.hl7.org/CodeSystem/condition-category",
              code: "problem-list-item",
              display: "Problem List Item"
            }
          ]
        }
      ],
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
        reference: `Patient/${resourceId || "patient-123"}`
      },
      onsetDateTime: "2020-01-10",
      recordedDate: "2020-01-15"
    },
    MedicationStatement: {
      resourceType: "MedicationStatement",
      id: "med-123",
      status: "active",
      medicationCodeableConcept: {
        coding: [
          {
            system: "http://www.nlm.nih.gov/research/umls/rxnorm",
            code: "860975",
            display: "Metformin 500 MG Oral Tablet"
          }
        ],
        text: "Metformin 500 MG Oral Tablet"
      },
      subject: {
        reference: `Patient/${resourceId || "patient-123"}`
      },
      effectivePeriod: {
        start: "2020-01-15"
      },
      dateAsserted: "2020-01-15",
      dosage: [
        {
          text: "1 tablet twice daily",
          timing: {
            repeat: {
              frequency: 2,
              period: 1,
              periodUnit: "d"
            }
          },
          route: {
            coding: [
              {
                system: "http://snomed.info/sct",
                code: "26643006",
                display: "Oral route"
              }
            ]
          },
          doseAndRate: [
            {
              type: {
                coding: [
                  {
                    system: "http://terminology.hl7.org/CodeSystem/dose-rate-type",
                    code: "ordered",
                    display: "Ordered"
                  }
                ]
              },
              doseQuantity: {
                value: 1,
                unit: "tablet",
                system: "http://terminology.hl7.org/CodeSystem/v3-orderableDrugForm",
                code: "TAB"
              }
            }
          ]
        }
      ]
    },
    DiagnosticReport: {
      resourceType: "DiagnosticReport",
      id: "rep-123",
      status: "final",
      category: [
        {
          coding: [
            {
              system: "http://terminology.hl7.org/CodeSystem/v2-0074",
              code: "LAB",
              display: "Laboratory"
            }
          ]
        }
      ],
      code: {
        coding: [
          {
            system: "http://loinc.org",
            code: "58410-2",
            display: "Complete blood count (hemogram) panel - Blood by Automated count"
          }
        ],
        text: "CBC"
      },
      subject: {
        reference: `Patient/${resourceId || "patient-123"}`
      },
      effectiveDateTime: "2023-06-14",
      issued: "2023-06-15T07:30:00Z",
      performer: [
        {
          reference: "Organization/org-456",
          display: "Community Hospital Laboratory"
        }
      ],
      result: [
        {
          reference: "Observation/obs-456"
        },
        {
          reference: "Observation/obs-457"
        }
      ],
      conclusion: "Normal CBC results"
    }
  };

  const renderPatientCard = (patient: any) => {
    return (
      <div className="space-y-4">
        <div className="text-lg font-bold border-b pb-2">
          {patient.name?.[0]?.given?.join(' ')} {patient.name?.[0]?.family}
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm font-medium text-muted-foreground">MRN</p>
            <p>{patient.identifier?.[0]?.value || 'Unknown'}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">DOB</p>
            <p>{patient.birthDate || 'Unknown'}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Gender</p>
            <p className="capitalize">{patient.gender || 'Unknown'}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Status</p>
            <p>{patient.active ? 'Active' : 'Inactive'}</p>
          </div>
        </div>
        
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">Address</p>
          <p>
            {patient.address?.[0]?.line?.[0] || ''}<br />
            {patient.address?.[0]?.city || ''}, {patient.address?.[0]?.state || ''} {patient.address?.[0]?.postalCode || ''}
          </p>
        </div>
        
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">Contact</p>
          <div className="space-y-1">
            {patient.telecom?.map((contact: any, i: number) => (
              <p key={i}>
                {contact.system === 'phone' ? '📞' : '✉️'} {contact.value}
                {contact.use && <span className="text-xs text-muted-foreground ml-2">({contact.use})</span>}
              </p>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderObservationCard = (observation: any) => {
    return (
      <div className="space-y-4">
        <div className="text-lg font-bold border-b pb-2">
          {observation.code?.text || 'Observation'}
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Value</p>
            <p className="text-lg">
              {observation.valueQuantity?.value} {observation.valueQuantity?.unit}
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Date</p>
            <p>{new Date(observation.effectiveDateTime).toLocaleString()}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Status</p>
            <p className="capitalize">{observation.status || 'Unknown'}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Category</p>
            <p>{observation.category?.[0]?.coding?.[0]?.display || 'Unknown'}</p>
          </div>
        </div>
        
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">Code</p>
          <p>
            {observation.code?.coding?.[0]?.display || 'Unknown'} 
            {observation.code?.coding?.[0]?.code && (
              <span className="text-xs text-muted-foreground ml-2">
                ({observation.code?.coding?.[0]?.code})
              </span>
            )}
          </p>
        </div>
      </div>
    );
  };

  const renderConditionCard = (condition: any) => {
    return (
      <div className="space-y-4">
        <div className="text-lg font-bold border-b pb-2">
          {condition.code?.text || 'Condition'}
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Status</p>
            <p className="capitalize">
              {condition.clinicalStatus?.coding?.[0]?.display || 'Unknown'}
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Onset Date</p>
            <p>{condition.onsetDateTime || 'Unknown'}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Verification</p>
            <p className="capitalize">
              {condition.verificationStatus?.coding?.[0]?.display || 'Unknown'}
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Recorded Date</p>
            <p>{condition.recordedDate || 'Unknown'}</p>
          </div>
        </div>
        
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">Code</p>
          <p>
            {condition.code?.coding?.[0]?.display || 'Unknown'} 
            {condition.code?.coding?.[0]?.code && (
              <span className="text-xs text-muted-foreground ml-2">
                ({condition.code?.coding?.[0]?.code})
              </span>
            )}
          </p>
        </div>
      </div>
    );
  };

  const renderMedicationStatementCard = (medication: any) => {
    return (
      <div className="space-y-4">
        <div className="text-lg font-bold border-b pb-2">
          {medication.medicationCodeableConcept?.text || 'Medication'}
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Status</p>
            <p className="capitalize">{medication.status || 'Unknown'}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Start Date</p>
            <p>{medication.effectivePeriod?.start || 'Unknown'}</p>
          </div>
        </div>
        
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">Dosage</p>
          <p>{medication.dosage?.[0]?.text || 'Unknown'}</p>
        </div>
        
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">Code</p>
          <p>
            {medication.medicationCodeableConcept?.coding?.[0]?.display || 'Unknown'} 
            {medication.medicationCodeableConcept?.coding?.[0]?.code && (
              <span className="text-xs text-muted-foreground ml-2">
                ({medication.medicationCodeableConcept?.coding?.[0]?.code})
              </span>
            )}
          </p>
        </div>
      </div>
    );
  };

  const renderDiagnosticReportCard = (report: any) => {
    return (
      <div className="space-y-4">
        <div className="text-lg font-bold border-b pb-2">
          {report.code?.text || 'Report'}
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Status</p>
            <p className="capitalize">{report.status || 'Unknown'}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Date</p>
            <p>{report.effectiveDateTime || 'Unknown'}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Category</p>
            <p>{report.category?.[0]?.coding?.[0]?.display || 'Unknown'}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Performer</p>
            <p>{report.performer?.[0]?.display || 'Unknown'}</p>
          </div>
        </div>
        
        {report.conclusion && (
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">Conclusion</p>
            <p>{report.conclusion}</p>
          </div>
        )}
        
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">Results</p>
          <div className="text-sm">
            {report.result?.length || 0} observation(s) linked
          </div>
        </div>
      </div>
    );
  };

  const renderResourceCard = () => {
    const resource = (mockFhirData as any)[resourceType];
    
    switch (resourceType) {
      case 'Patient':
        return renderPatientCard(resource);
      case 'Observation':
        return renderObservationCard(resource);
      case 'Condition':
        return renderConditionCard(resource);
      case 'MedicationStatement':
        return renderMedicationStatementCard(resource);
      case 'DiagnosticReport':
        return renderDiagnosticReportCard(resource);
      default:
        return <div>Unknown resource type</div>;
    }
  };

  const copyToClipboard = () => {
    const resource = (mockFhirData as any)[resourceType];
    navigator.clipboard.writeText(JSON.stringify(resource, null, 2));
    
    toast({
      title: "Copied to clipboard",
      description: `${resourceType} resource JSON copied to clipboard`,
    });
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>FHIR {resourceType} Resource</span>
          <Button variant="outline" size="sm" onClick={copyToClipboard}>
            <FileJson className="h-4 w-4 mr-2" />
            Copy JSON
          </Button>
        </CardTitle>
        <CardDescription>
          ID: {resourceId || (mockFhirData as any)[resourceType].id}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as 'rendered' | 'raw')}>
          <TabsList className="mb-4">
            <TabsTrigger value="rendered">Rendered View</TabsTrigger>
            <TabsTrigger value="raw">Raw JSON</TabsTrigger>
          </TabsList>
          
          <TabsContent value="rendered">
            {renderResourceCard()}
          </TabsContent>
          
          <TabsContent value="raw">
            <pre className="bg-muted p-4 rounded-md overflow-auto text-xs max-h-96">
              {JSON.stringify((mockFhirData as any)[resourceType], null, 2)}
            </pre>
          </TabsContent>
        </Tabs>
      </CardContent>
      <CardFooter className="flex justify-between">
        <Button variant="link" size="sm" className="text-xs text-muted-foreground px-0">
          View in FHIR Browser <ArrowRight className="ml-1 h-3 w-3" />
        </Button>
        <Button variant="link" size="sm" className="text-xs text-muted-foreground px-0">
          Google Healthcare API Docs <ExternalLink className="ml-1 h-3 w-3" />
        </Button>
      </CardFooter>
    </Card>
  );
}
