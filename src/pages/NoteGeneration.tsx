
import { useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { NoteGenerator } from "@/components/note-generation/NoteGenerator";
import { BatchNoteGenerator } from "@/components/note-generation/BatchNoteGenerator";
import { ExportOptions } from "@/components/note-generation/ExportOptions";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function NoteGeneration() {
  const [selectedPatient, setSelectedPatient] = useState<string>("");
  const [patients, setPatients] = useState<Array<{ id: string; name: string; mrn: string }>>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("single");
  const [selectedNoteType, setSelectedNoteType] = useState<string>("");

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
          <TabsList>
            <TabsTrigger value="single">Single Patient</TabsTrigger>
            <TabsTrigger value="batch">Batch Generation</TabsTrigger>
            <TabsTrigger value="export">Export Data</TabsTrigger>
          </TabsList>
          
          <TabsContent value="single" className="space-y-4">
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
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

          <TabsContent value="export" className="space-y-4">
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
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
