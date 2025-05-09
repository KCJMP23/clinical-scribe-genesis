
import { useState, useEffect } from "react";
import { Layout } from "@/components/layout/Layout";
import { SinglePatientTab } from "@/components/note-generation/SinglePatientTab";
import { ExportTab } from "@/components/note-generation/ExportTab";
import { BatchNoteGenerator } from "@/components/note-generation/BatchNoteGenerator";
import { BulkRecordEnhancer } from "@/components/utils/BulkRecordEnhancer";
import { supabase } from "@/integrations/supabase/client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useIsMobile } from "@/hooks/use-mobile";

interface Patient {
  id: string;
  name: string;
  mrn: string;
}

export default function NoteGeneration() {
  const [selectedPatient, setSelectedPatient] = useState<string>("");
  const [patients, setPatients] = useState<Patient[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("single");
  const [selectedNoteType, setSelectedNoteType] = useState<string>("");
  const isMobile = useIsMobile();

  // Fetch patients when component mounts
  useEffect(() => {
    fetchPatients();
  }, []);

  async function fetchPatients() {
    try {
      setIsLoading(true);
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

  const handleNoteGenerated = () => {
    // Could refresh patient data or notes list if needed
  };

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
            <SinglePatientTab
              patients={patients}
              selectedPatient={selectedPatient}
              onPatientSelect={setSelectedPatient}
              onNoteGenerated={handleNoteGenerated}
              onNoteTypeChange={setSelectedNoteType}
              isLoading={isLoading}
            />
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
            <ExportTab
              patients={patients}
              selectedPatient={selectedPatient}
              selectedNoteType={selectedNoteType}
              onPatientSelect={setSelectedPatient}
              onNoteTypeSelect={setSelectedNoteType}
              isLoading={isLoading}
            />
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
