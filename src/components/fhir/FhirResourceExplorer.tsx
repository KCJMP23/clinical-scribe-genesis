
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, FileJson, List, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";

interface FhirResourceExplorerProps {
  patientId?: string;
  resourceType?: string;
  initialResource?: any;
  standalone?: boolean;
}

export function FhirResourceExplorer({ 
  patientId, 
  resourceType = 'Patient',
  initialResource,
  standalone = true
}: FhirResourceExplorerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedResource, setSelectedResource] = useState<any>(initialResource || null);
  const [resourceFormat, setResourceFormat] = useState<'json' | 'rendered'>('rendered');
  const [resourceDetails, setResourceDetails] = useState<null | any>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const { toast } = useToast();

  // Mock resources list for demonstration
  const mockResourcesList = [
    { resourceType: 'Patient', id: patientId || 'example-patient-1', display: 'John Smith' },
    { resourceType: 'Condition', id: 'example-condition-1', display: 'Type 2 diabetes' },
    { resourceType: 'Observation', id: 'example-observation-1', display: 'Blood glucose' },
    { resourceType: 'MedicationStatement', id: 'example-medication-1', display: 'Metformin 500mg' },
    { resourceType: 'DiagnosticReport', id: 'example-report-1', display: 'Comprehensive metabolic panel' },
  ];

  const [resources, setResources] = useState(mockResourcesList);

  // Filter resources based on search query
  useEffect(() => {
    if (searchQuery.trim() === '') {
      setResources(mockResourcesList);
      return;
    }

    const filteredResources = mockResourcesList.filter(resource => 
      resource.display.toLowerCase().includes(searchQuery.toLowerCase()) ||
      resource.resourceType.toLowerCase().includes(searchQuery.toLowerCase()) ||
      resource.id.toLowerCase().includes(searchQuery.toLowerCase())
    );
    
    setResources(filteredResources);
  }, [searchQuery]);

  // Handle resource selection
  const handleResourceClick = (resource: any) => {
    setSelectedResource(resource);
    
    // Fetch resource details mock - in a real app, this would call a FHIR API
    const mockResourceDetails = getMockResourceDetails(resource.resourceType, resource.id);
    setResourceDetails(mockResourceDetails);
  };

  // Mock function to get resource details
  const getMockResourceDetails = (type: string, id: string) => {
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

  // View resource details in modal
  const handleViewDetails = () => {
    if (resourceDetails) {
      setIsDetailsOpen(true);
    }
  };

  // Copy resource JSON to clipboard
  const handleCopyJson = () => {
    if (resourceDetails) {
      navigator.clipboard.writeText(JSON.stringify(resourceDetails, null, 2));
      toast({
        title: "JSON copied",
        description: "The resource JSON has been copied to your clipboard"
      });
    }
  };

  // Render resource details based on format
  const renderResourceDetails = () => {
    if (!resourceDetails) return <p>No resource selected</p>;

    if (resourceFormat === 'json') {
      return (
        <pre className="bg-slate-100 dark:bg-slate-800 p-4 rounded-md overflow-auto text-xs font-mono">
          {JSON.stringify(resourceDetails, null, 2)}
        </pre>
      );
    }

    return (
      <div className="space-y-6">
        {renderResourceByType(resourceDetails)}
      </div>
    );
  };

  // Render specific resource types in a human-readable format
  const renderResourceByType = (resource: any) => {
    switch (resource.resourceType) {
      case 'Patient':
        return renderPatient(resource);
      case 'Condition':
        return renderCondition(resource);
      case 'Observation':
        return renderObservation(resource);
      default:
        return (
          <div className="space-y-4">
            <div className="text-lg font-bold mb-2">{resource.resourceType} Resource</div>
            <p className="text-sm text-muted-foreground">ID: {resource.id}</p>
            <pre className="bg-slate-100 dark:bg-slate-800 p-2 rounded-md overflow-auto text-xs font-mono">
              {JSON.stringify(resource, null, 2)}
            </pre>
          </div>
        );
    }
  };

  // Render Patient resource
  const renderPatient = (patient: any) => {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-bold">
          {patient.name?.[0]?.given?.join(' ')} {patient.name?.[0]?.family}
        </h3>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Gender</p>
            <p className="capitalize">{patient.gender || 'Unknown'}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Birth Date</p>
            <p>{patient.birthDate || 'Unknown'}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Status</p>
            <p>{patient.active ? 'Active' : 'Inactive'}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">MRN</p>
            <p>{patient.identifier?.[0]?.value || 'Unknown'}</p>
          </div>
        </div>
      </div>
    );
  };

  // Render Condition resource
  const renderCondition = (condition: any) => {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-bold">
          {condition.code?.text || 'Unknown Condition'}
        </h3>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Status</p>
            <p className="capitalize">{condition.clinicalStatus?.coding?.[0]?.display || 'Unknown'}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Code</p>
            <p>{condition.code?.coding?.[0]?.code || 'Unknown'}</p>
          </div>
        </div>

        <div>
          <p className="text-sm font-medium text-muted-foreground">Subject</p>
          <p>{condition.subject?.reference || 'Unknown'}</p>
        </div>
      </div>
    );
  };

  // Render Observation resource
  const renderObservation = (observation: any) => {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-bold">
          {observation.code?.coding?.[0]?.display || 'Unknown Observation'}
        </h3>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Status</p>
            <p className="capitalize">{observation.status || 'Unknown'}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Value</p>
            <p className="text-lg">
              {observation.valueQuantity?.value} {observation.valueQuantity?.unit}
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Code</p>
            <p>{observation.code?.coding?.[0]?.code || 'Unknown'}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">System</p>
            <p className="truncate text-xs">{observation.code?.coding?.[0]?.system || 'Unknown'}</p>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      {standalone && (
        <Card className="w-full">
          <CardHeader>
            <CardTitle>FHIR Resource Explorer</CardTitle>
            <CardDescription>
              Browse and inspect FHIR resources
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col space-y-4">
              <div className="flex space-x-2">
                <div className="relative flex-grow">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input 
                    className="pl-8"
                    placeholder="Search resources..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <Button variant="outline" onClick={() => setSearchQuery('')}>
                  Clear
                </Button>
              </div>
              
              <div className="flex flex-col md:flex-row gap-4 h-[400px]">
                {/* Resource list */}
                <Card className="flex-1 border shadow-sm">
                  <CardHeader className="p-3">
                    <CardTitle className="text-sm">Resources</CardTitle>
                  </CardHeader>
                  <CardContent className="p-0">
                    <ScrollArea className="h-[330px]">
                      <div className="divide-y">
                        {resources.map((resource, index) => (
                          <div 
                            key={index}
                            className={`p-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 
                              ${selectedResource?.id === resource.id ? 'bg-slate-100 dark:bg-slate-800' : ''}`}
                            onClick={() => handleResourceClick(resource)}
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <Badge variant="outline" className="mb-1">
                                  {resource.resourceType}
                                </Badge>
                                <p className="text-sm font-medium">{resource.display}</p>
                                <p className="text-xs text-muted-foreground">{resource.id}</p>
                              </div>
                              <Button variant="ghost" size="sm">
                                View
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  </CardContent>
                </Card>
                
                {/* Resource details */}
                <Card className="flex-1 border shadow-sm">
                  <CardHeader className="p-3">
                    <CardTitle className="text-sm flex justify-between items-center">
                      <span>Resource Details</span>
                      <div className="flex items-center space-x-1">
                        <Button 
                          size="sm" 
                          variant={resourceFormat === 'rendered' ? 'default' : 'outline'} 
                          className="h-7 text-xs"
                          onClick={() => setResourceFormat('rendered')}
                        >
                          <List className="h-3.5 w-3.5 mr-1" />
                          Rendered
                        </Button>
                        <Button 
                          size="sm" 
                          variant={resourceFormat === 'json' ? 'default' : 'outline'} 
                          className="h-7 text-xs"
                          onClick={() => setResourceFormat('json')}
                        >
                          <FileJson className="h-3.5 w-3.5 mr-1" />
                          JSON
                        </Button>
                      </div>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-3">
                    <ScrollArea className="h-[315px]">
                      {selectedResource ? (
                        renderResourceDetails()
                      ) : (
                        <div className="flex flex-col items-center justify-center h-full text-center p-4">
                          <Sparkles className="h-8 w-8 text-muted-foreground mb-2" />
                          <p className="text-sm text-muted-foreground">
                            Select a resource from the list to view its details
                          </p>
                        </div>
                      )}
                    </ScrollArea>
                  </CardContent>
                </Card>
              </div>
              
              {selectedResource && (
                <div className="flex justify-end space-x-2">
                  <Button variant="outline" onClick={handleCopyJson}>
                    <FileJson className="h-4 w-4 mr-2" />
                    Copy JSON
                  </Button>
                  <Button onClick={handleViewDetails}>
                    View Full Resource
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Resource details modal */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>FHIR Resource: {resourceDetails?.resourceType}</DialogTitle>
            <DialogDescription>
              ID: {resourceDetails?.id}
            </DialogDescription>
          </DialogHeader>
          
          <div className="flex-1 overflow-hidden">
            <Tabs defaultValue="rendered" className="w-full">
              <TabsList>
                <TabsTrigger value="rendered">Rendered</TabsTrigger>
                <TabsTrigger value="json">JSON</TabsTrigger>
              </TabsList>
              
              <TabsContent value="rendered" className="p-4">
                <ScrollArea className="h-[50vh]">
                  {resourceDetails && renderResourceByType(resourceDetails)}
                </ScrollArea>
              </TabsContent>
              
              <TabsContent value="json" className="p-4">
                <ScrollArea className="h-[50vh]">
                  <pre className="bg-slate-100 dark:bg-slate-800 p-4 rounded-md overflow-auto text-xs font-mono">
                    {resourceDetails && JSON.stringify(resourceDetails, null, 2)}
                  </pre>
                </ScrollArea>
              </TabsContent>
            </Tabs>
          </div>
          
          <div className="flex justify-end mt-4">
            <Button variant="outline" onClick={handleCopyJson} className="mr-2">
              <FileJson className="h-4 w-4 mr-2" />
              Copy JSON
            </Button>
            <Button variant="default" onClick={() => setIsDetailsOpen(false)}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
