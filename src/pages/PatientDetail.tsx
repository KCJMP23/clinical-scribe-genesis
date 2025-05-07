
import { useState } from "react";
import { useParams } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { PatientHeader } from "@/components/patient/PatientHeader";
import { ViewModeSelector } from "@/components/patient/ViewModeSelector";
import { TraditionalView } from "@/components/patient/TraditionalView";
import { DataViews } from "@/components/patient/DataViews";
import { usePatientData } from "@/hooks/usePatientData";
import { PatientLoading } from "@/components/patient/PatientLoading";
import { PatientNotFound } from "@/components/patient/PatientNotFound";
import { usePatientAIEnhancement } from "@/components/patient/PatientAIEnhancement";

const PatientDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [isNoteDialogOpen, setIsNoteDialogOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'traditional' | 'tabular' | 'fhir' | 'bigquery' | 'template'>('traditional');
  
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

  if (loading) {
    return <PatientLoading />;
  }

  if (!patient) {
    return <PatientNotFound />;
  }

  return (
    <Layout>
      <div className="container py-4 px-0 md:py-6 max-w-screen-xl mx-auto">
        {/* Patient header */}
        <PatientHeader 
          patient={patient}
          isNoteDialogOpen={isNoteDialogOpen}
          setIsNoteDialogOpen={setIsNoteDialogOpen}
          onNoteGenerated={handleNoteGenerated}
        />
        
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
      </div>
    </Layout>
  );
};

export default PatientDetail;
