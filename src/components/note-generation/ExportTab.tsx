
import { ExportConfigurationCard } from "@/components/note-generation/ExportConfigurationCard";
import { ExportOptions } from "@/components/note-generation/ExportOptions";
import { useIsMobile } from "@/hooks/use-mobile";

interface Patient {
  id: string;
  name: string;
  mrn: string;
}

interface ExportTabProps {
  patients: Patient[];
  selectedPatient: string;
  selectedNoteType: string;
  onPatientSelect: (patientId: string) => void;
  onNoteTypeSelect: (noteType: string) => void;
  isLoading: boolean;
}

export function ExportTab({
  patients,
  selectedPatient,
  selectedNoteType,
  onPatientSelect,
  onNoteTypeSelect,
  isLoading
}: ExportTabProps) {
  const isMobile = useIsMobile();
  
  return (
    <div className={`grid gap-6 ${isMobile ? 'grid-cols-1' : 'md:grid-cols-2'}`}>
      <ExportConfigurationCard
        patients={patients}
        selectedPatient={selectedPatient}
        selectedNoteType={selectedNoteType}
        onPatientSelect={onPatientSelect}
        onNoteTypeSelect={onNoteTypeSelect}
        isLoading={isLoading}
      />

      <ExportOptions 
        patientId={selectedPatient || undefined} 
        noteType={selectedNoteType || undefined} 
      />
    </div>
  );
}
