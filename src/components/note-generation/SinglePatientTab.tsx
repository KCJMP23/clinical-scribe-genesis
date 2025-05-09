
import { PatientSelectionCard } from "@/components/note-generation/PatientSelectionCard";
import { NoteGenerator } from "@/components/note-generation/NoteGenerator";
import { useIsMobile } from "@/hooks/use-mobile";

interface Patient {
  id: string;
  name: string;
  mrn: string;
}

interface SinglePatientTabProps {
  patients: Patient[];
  selectedPatient: string;
  onPatientSelect: (patientId: string) => void;
  onNoteGenerated: () => void;
  onNoteTypeChange: (noteType: string) => void;
  isLoading: boolean;
}

export function SinglePatientTab({
  patients,
  selectedPatient,
  onPatientSelect,
  onNoteGenerated,
  onNoteTypeChange,
  isLoading
}: SinglePatientTabProps) {
  const isMobile = useIsMobile();
  
  return (
    <div className={`grid gap-6 ${isMobile ? 'grid-cols-1' : 'md:grid-cols-2'}`}>
      <PatientSelectionCard
        patients={patients}
        selectedPatient={selectedPatient}
        onPatientSelect={onPatientSelect}
        isLoading={isLoading}
      />

      {selectedPatient && (
        <NoteGenerator 
          patientId={selectedPatient} 
          onNoteGenerated={onNoteGenerated}
          onNoteTypeChange={onNoteTypeChange}
        />
      )}
    </div>
  );
}
