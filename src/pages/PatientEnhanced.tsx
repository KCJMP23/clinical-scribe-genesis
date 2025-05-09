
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
import { PatientAnalyticsDashboard } from "@/components/patient/dashboard/PatientAnalyticsDashboard";
import { NoteSummaryDialog } from "@/components/patient/dialogs/NoteSummaryDialog";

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
        <PatientAnalyticsDashboard patientId={id!} />
        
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
        <NoteSummaryDialog
          isOpen={showSummaryDialog}
          onOpenChange={setShowSummaryDialog}
          selectedNoteId={selectedNoteId}
          selectedNoteContent={selectedNoteContent}
          patientId={id}
        />
      </div>
    </LayoutWithFAB>
  );
};

export default PatientEnhanced;
