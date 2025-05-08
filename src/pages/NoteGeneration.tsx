
import { useState, useEffect } from "react";
import { Layout } from "@/components/layout/Layout";
import { NoteGenerator } from "@/components/note-generation/NoteGenerator";
import { BatchNoteGenerator } from "@/components/note-generation/BatchNoteGenerator";
import { ExportOptions } from "@/components/note-generation/ExportOptions";
import { BulkRecordEnhancer } from "@/components/utils/BulkRecordEnhancer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useIsMobile } from "@/hooks/use-mobile";
import { DataPagination } from "@/components/ui/data-pagination";

export default function NoteGeneration() {
  const [selectedPatient, setSelectedPatient] = useState<string>("");
  const [patients, setPatients] = useState<Array<{ id: string; name: string; mrn: string }>>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("single");
  const [selectedNoteType, setSelectedNoteType] = useState<string>("");
  const isMobile = useIsMobile();

  // Fetch patients when component mounts
  useEffect(() => {
    async function fetchPatients() {
      try {
        const { data, error } = await supabase
          .from("patients")
          .select("id, first_name, last_name, mrn")
          .order("last_name", { ascending: true });

        if (error) {
          throw error;
        }

        const formattedPatients = data.map((patient) => ({
          id: patient.id,
          name: `${patient.last_name}, ${patient.first_name}`,
          mrn: patient.mrn,
        }));

        setPatients(formattedPatients);

        // Auto-select first patient if available
        if (formattedPatients.length > 0) {
          setSelectedPatient(formattedPatients[0].id);
        }
      } catch (error) {
        console.error("Error fetching patients:", error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchPatients();
  }, []);

  const handleNoteGenerated = () => {
    // Could refresh patient data or notes list if needed
  };

  const selectedPatientInfo = patients.find(p => p.id === selectedPatient);

  // Render patient item for pagination
  const renderPatientItem = (patient: { id: string; name: string; mrn: string }) => (
    <div 
      key={patient.id} 
      className={`p-3 border rounded-md cursor-pointer transition-colors ${
        patient.id === selectedPatient ? 'bg-primary/10 border-primary/30' : 'hover:bg-muted/50'
      }`}
      onClick={() => setSelectedPatient(patient.id)}
    >
      <div className="font-medium">{patient.name}</div>
      <div className="text-xs text-muted-foreground">MRN: {patient.mrn}</div>
    </div>
  );

  return (
    <Layout>
      <div className="page-container max-w-full">
        <div className="page-header">
          <h1 className="page-title">Clinical Note Generation</h1>
          <p className="page-description">
            Generate AI-powered clinical notes for patients individually or in batch
          </p>
        </div>
        
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className={`mb-4 ${isMobile ? 'w-full' : ''}`}>
            <TabsTrigger value="single" className={isMobile ? "flex-1" : ""}>Single Patient</TabsTrigger>
            <TabsTrigger value="batch" className={isMobile ? "flex-1" : ""}>Batch Generation</TabsTrigger>
            <TabsTrigger value="enhance" className={isMobile ? "flex-1" : ""}>Enhance Records</TabsTrigger>
            <TabsTrigger value="export" className={isMobile ? "flex-1" : ""}>Export Data</TabsTrigger>
          </TabsList>
          
          <TabsContent value="single" className="space-y-4">
            <div className={`grid gap-6 ${isMobile ? 'grid-cols-1' : 'md:grid-cols-2'}`}>
              <Card>
                <CardHeader className={isMobile ? 'pb-3' : ''}>
                  <CardTitle>Patient Selection</CardTitle>
                  <CardDescription>
                    Choose a patient to generate notes for
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <div>Loading patients...</div>
                  ) : patients.length > 0 ? (
                    <>
                      {isMobile ? (
                        // Mobile view with pagination
                        <div className="space-y-4">
                          <DataPagination
                            data={patients}
                            itemsPerPage={5}
                            renderItem={(patient) => renderPatientItem(patient)}
                            emptyState={
                              <div className="text-center py-4">
                                <p>No patients available.</p>
                              </div>
                            }
                          />
                          
                          {selectedPatientInfo && (
                            <div className="mt-4 p-3 bg-muted/30 rounded-md">
                              <p className="font-medium">Selected Patient</p>
                              <p className="text-sm">{selectedPatientInfo.name}</p>
                              <p className="text-sm text-muted-foreground">MRN: {selectedPatientInfo.mrn}</p>
                            </div>
                          )}
                        </div>
                      ) : (
                        // Desktop view with dropdown
                        <>
                          <div className="mb-4">
                            <label className="block text-sm font-medium mb-1">Select Patient</label>
                            <Select value={selectedPatient} onValueChange={setSelectedPatient}>
                              <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select patient" />
                              </SelectTrigger>
                              <SelectContent>
                                {patients.map((patient) => (
                                  <SelectItem key={patient.id} value={patient.id}>
                                    {patient.name} (MRN: {patient.mrn})
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          {selectedPatient && selectedPatientInfo && (
                            <div className="text-sm">
                              <p><strong>Selected:</strong> {selectedPatientInfo.name}</p>
                              <p><strong>MRN:</strong> {selectedPatientInfo.mrn}</p>
                            </div>
                          )}
                        </>
                      )}
                    </>
                  ) : (
                    <div className="text-center py-4">
                      <p>No patients available. Generate patients first from the Data Generation page.</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {selectedPatient && (
                <NoteGenerator 
                  patientId={selectedPatient} 
                  onNoteGenerated={handleNoteGenerated}
                  onNoteTypeChange={setSelectedNoteType}
                />
              )}
            </div>
          </TabsContent>
          
          <TabsContent value="batch">
            <BatchNoteGenerator 
              patients={patients}
              onGenerationComplete={handleNoteGenerated}
              onNoteTypeChange={setSelectedNoteType}
            />
          </TabsContent>

          <TabsContent value="enhance" className="space-y-4">
            <BulkRecordEnhancer />
          </TabsContent>
          
          <TabsContent value="export" className="space-y-4">
            <div className={`grid gap-6 ${isMobile ? 'grid-cols-1' : 'md:grid-cols-2'}`}>
              <Card>
                <CardHeader className={isMobile ? 'pb-3' : ''}>
                  <CardTitle>Export Configuration</CardTitle>
                  <CardDescription>
                    Select what data you want to export
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <div>Loading options...</div>
                  ) : (
                    <>
                      <div className="mb-4">
                        <label className="block text-sm font-medium mb-1">Select Patient (Optional)</label>
                        <Select value={selectedPatient} onValueChange={setSelectedPatient}>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="All patients" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="">All patients</SelectItem>
                            {patients.map((patient) => (
                              <SelectItem key={patient.id} value={patient.id}>
                                {patient.name} (MRN: {patient.mrn})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="mb-4">
                        <label className="block text-sm font-medium mb-1">Select Note Type (Optional)</label>
                        <Select value={selectedNoteType} onValueChange={setSelectedNoteType}>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="All note types" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="">All note types</SelectItem>
                            <SelectItem value="SOAP Note">SOAP Note</SelectItem>
                            <SelectItem value="Progress Note">Progress Note</SelectItem>
                            <SelectItem value="H&P">History & Physical</SelectItem>
                            <SelectItem value="Discharge Summary">Discharge Summary</SelectItem>
                            <SelectItem value="Consultation Note">Consultation Note</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>

              <ExportOptions 
                patientId={selectedPatient || undefined} 
                noteType={selectedNoteType || undefined} 
              />
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
