
import { useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { NoteGenerator } from "@/components/note-generation/NoteGenerator";
import { BatchNoteGenerator } from "@/components/note-generation/BatchNoteGenerator";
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
                />
              )}
            </div>
          </TabsContent>
          
          <TabsContent value="batch">
            <BatchNoteGenerator 
              patients={patients}
              onGenerationComplete={handleNoteGenerated}
            />
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
