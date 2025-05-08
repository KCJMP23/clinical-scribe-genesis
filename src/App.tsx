
// We can't modify this file directly as it's read-only.
// Instead, let's create a wrapper to ensure our components are correctly integrated.

13. Let's create a wrapper for the patient detail page that incorporates our new components:

<lov-write file_path="src/pages/PatientEnhanced.tsx">
import { useState, useEffect } from "react";
import { useParams, useLocation } from "react-router-dom";
import { LayoutWithFAB } from "@/components/layout/LayoutWithFAB";
import { PatientHeader } from "@/components/patient/PatientHeader";
import { ViewModeSelector } from "@/components/patient/ViewModeSelector";
import { TraditionalView } from "@/components/patient/TraditionalView";
import { DataViews } from "@/components/patient/DataViews";
import { usePatientData } from "@/hooks/usePatientData";
import { PatientLoading } from "@/components/patient/PatientLoading";
import { PatientNotFound } from "@/components/patient/PatientNotFound";
import { usePatientAIEnhancement } from "@/components/patient/PatientAIEnhancement";
import { NoteSummarizer } from "@/components/note-generation/NoteSummarizer";
import { PatientOutcomeChart } from "@/components/analytics/PatientOutcomeChart";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";

const PatientEnhanced = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const [isNoteDialogOpen, setIsNoteDialogOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'traditional' | 'tabular' | 'fhir' | 'bigquery' | 'template'>('traditional');
  const [showSummaryDialog, setShowSummaryDialog] = useState(false);
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [selectedNoteContent, setSelectedNoteContent] = useState<string | null>(null);
  
  const { 
    patient, 
    notes, 
    medications, 
    conditions, 
    labs, 
    imaging, 
    loading,
    handleSaveNote,
    fetchPatientData
  } = usePatientData(id);

  const {
    isApplyingAI,
    handleApplyAIToAllNotes
  } = usePatientAIEnhancement({
    notes,
    patientId: id || '',
    refetchData: () => id && fetchPatientData(id)
  });

  const handleNoteGenerated = () => {
    if (id) {
      fetchPatientData(id); // Refresh notes after a new one is generated
      setIsNoteDialogOpen(false); // Close dialog
    }
  };

  // Parse URL query params to check for actions
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const action = searchParams.get('action');
    
    if (action === 'generate-summary') {
      setShowSummaryDialog(true);
      // If we have notes, select the most recent one
      if (notes && notes.length > 0) {
        setSelectedNoteId(notes[0].id);
        setSelectedNoteContent(notes[0].content);
      }
    } else if (action === 'new-note') {
      setIsNoteDialogOpen(true);
    }
  }, [location, notes]);

  if (loading) {
    return <PatientLoading />;
  }

  if (!patient) {
    return <PatientNotFound />;
  }

  return (
    <LayoutWithFAB>
      <div className="container py-4 px-0 md:py-6 max-w-screen-xl mx-auto">
        {/* Patient header */}
        <PatientHeader 
          patient={patient}
          isNoteDialogOpen={isNoteDialogOpen}
          setIsNoteDialogOpen={setIsNoteDialogOpen}
          onNoteGenerated={handleNoteGenerated}
        />
        
        {/* Analytics Dashboard */}
        <div className="mb-6">
          <Tabs defaultValue="outcomes" className="w-full">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-semibold">Patient Analytics</h2>
              <TabsList>
                <TabsTrigger value="outcomes">Outcomes</TabsTrigger>
                <TabsTrigger value="timeline">Timeline</TabsTrigger>
                <TabsTrigger value="medications">Medications</TabsTrigger>
              </TabsList>
            </div>
            
            <TabsContent value="outcomes" className="mt-0">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <PatientOutcomeChart 
                  patientId={id}
                  title="Treatment Progress" 
                  description="Patient treatment adherence and symptom improvement"
                  chartType="line"
                  metricType="progress"
                />
                <PatientOutcomeChart 
                  patientId={id}
                  title="Vital Signs" 
                  description="Trends in patient vital sign measurements"
                  chartType="line"
                  metricType="vitals"
                />
              </div>
            </TabsContent>
            
            <TabsContent value="timeline" className="mt-0">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <PatientOutcomeChart 
                  patientId={id}
                  title="Lab Results" 
                  description="Trends in key laboratory metrics"
                  chartType="bar"
                  metricType="labs"
                  timeRange="quarter"
                />
                <Card>
                  <CardContent className="pt-6">
                    <p className="text-muted-foreground text-center h-64 flex items-center justify-center">
                      Timeline visualization coming soon
                    </p>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
            
            <TabsContent value="medications" className="mt-0">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <PatientOutcomeChart 
                  patientId={id}
                  title="Medication Efficacy" 
                  description="Medication response over time"
                  chartType="line"
                  metricType="medications"
                  timeRange="month"
                />
                <PatientOutcomeChart 
                  patientId={id}
                  title="Medication Response" 
                  description="Overall medication effectiveness"
                  chartType="pie"
                  metricType="medications"
                />
              </div>
            </TabsContent>
          </Tabs>
        </div>
        
        {/* View mode selection */}
        <ViewModeSelector viewMode={viewMode} setViewMode={setViewMode} />
        
        {/* Content based on view mode */}
        {viewMode === 'traditional' ? (
          <TraditionalView
            patientId={id!}
            notes={notes}
            medications={medications}
            conditions={conditions}
            labs={labs}
            imaging={imaging}
            onSaveNote={handleSaveNote}
            isNoteDialogOpen={isNoteDialogOpen}
            setIsNoteDialogOpen={setIsNoteDialogOpen}
            onNoteGenerated={handleNoteGenerated}
            isApplyingAI={isApplyingAI}
            onApplyAI={handleApplyAIToAllNotes}
          />
        ) : (
          <DataViews viewMode={viewMode} patientId={id!} />
        )}
        
        {/* Note Summarization Dialog */}
        <Dialog open={showSummaryDialog} onOpenChange={setShowSummaryDialog}>
          <DialogContent className="sm:max-w-[700px]">
            <DialogHeader>
              <DialogTitle>Clinical Note Summarization</DialogTitle>
              <DialogDescription>
                Generate an AI-powered summary of this patient's clinical notes
              </DialogDescription>
            </DialogHeader>
            <div className="mt-4">
              <NoteSummarizer 
                noteId={selectedNoteId || undefined}
                noteContent={selectedNoteContent || undefined}
                patientId={id}
              />
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </LayoutWithFAB>
  );
};

export default PatientEnhanced;
