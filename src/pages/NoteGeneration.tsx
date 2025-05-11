
import { useState } from "react";
import { NoteGenerator } from "@/components/note-generation/NoteGenerator";
import { BatchNoteGenerator } from "@/components/note-generation/BatchNoteGenerator";
import { ExportOptions } from "@/components/note-generation/ExportOptions";
import { BulkRecordEnhancer } from "@/components/utils/BulkRecordEnhancer";
import { PatientSelection } from "@/components/note-generation/PatientSelection";
import { ExportConfiguration } from "@/components/note-generation/ExportConfiguration";
import { useFetchPatients } from "@/components/note-generation/useFetchPatients";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useIsMobile } from "@/hooks/use-mobile";

export default function NoteGeneration() {
  const { patients, isLoading, selectedPatient, setSelectedPatient } = useFetchPatients();
  const [activeTab, setActiveTab] = useState("single");
  const [selectedNoteType, setSelectedNoteType] = useState<string>("");
  const isMobile = useIsMobile();

  const handleNoteGenerated = () => {
    // Could refresh patient data or notes list if needed
  };

  return (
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
            <PatientSelection 
              patients={patients}
              selectedPatient={selectedPatient}
              setSelectedPatient={setSelectedPatient}
              isLoading={isLoading}
            />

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
            <ExportConfiguration
              patients={patients}
              selectedPatient={selectedPatient}
              setSelectedPatient={setSelectedPatient}
              selectedNoteType={selectedNoteType}
              setSelectedNoteType={setSelectedNoteType}
              isLoading={isLoading}
            />

            <ExportOptions 
              patientId={selectedPatient || undefined} 
              noteType={selectedNoteType || undefined} 
            />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
