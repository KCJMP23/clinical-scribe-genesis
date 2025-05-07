
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PatientNotes } from "./PatientNotes";
import { PatientMedications } from "./PatientMedications";
import { PatientConditions } from "./PatientConditions";
import { PatientLabs } from "./PatientLabs";
import { PatientImaging } from "./PatientImaging";
import { FileText, Pill, Stethoscope, AlertCircle, Image } from "lucide-react";

interface Note {
  id: string;
  patient_id: string;
  type: string;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
}

interface Medication {
  id: string;
  patient_id: string;
  name: string;
  dosage: string;
  frequency: string;
  start_date: string;
  end_date: string | null;
  active: boolean;
}

interface Condition {
  id: string;
  patient_id: string;
  name: string;
  status: string;
  onset_date: string | null;
}

interface Lab {
  id: string;
  patient_id: string;
  test_name: string;
  result: string;
  reference_range: string | null;
  test_date: string;
}

interface Imaging {
  id: string;
  patient_id: string;
  type: string;
  description: string;
  image_url: string | null;
  performed_date: string;
}

interface TraditionalViewProps {
  patientId: string;
  notes: Note[];
  medications: Medication[];
  conditions: Condition[];
  labs: Lab[];
  imaging: Imaging[];
  onSaveNote: (noteId: string, content: string) => Promise<void>;
  isNoteDialogOpen: boolean;
  setIsNoteDialogOpen: (open: boolean) => void;
  onNoteGenerated: () => void;
  isApplyingAI: boolean;
  onApplyAI: () => Promise<void>;
}

export function TraditionalView({
  patientId,
  notes,
  medications,
  conditions,
  labs,
  imaging,
  onSaveNote,
  isNoteDialogOpen,
  setIsNoteDialogOpen,
  onNoteGenerated,
  isApplyingAI,
  onApplyAI
}: TraditionalViewProps) {
  return (
    <Tabs defaultValue="notes" className="w-full">
      <TabsList className="mb-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm">
        <TabsTrigger value="notes" className="gap-2">
          <FileText className="h-4 w-4" />
          <span className="hidden sm:inline">Notes</span>
        </TabsTrigger>
        <TabsTrigger value="medications" className="gap-2">
          <Pill className="h-4 w-4" />
          <span className="hidden sm:inline">Medications</span>
        </TabsTrigger>
        <TabsTrigger value="conditions" className="gap-2">
          <Stethoscope className="h-4 w-4" />
          <span className="hidden sm:inline">Conditions</span>
        </TabsTrigger>
        <TabsTrigger value="labs" className="gap-2">
          <AlertCircle className="h-4 w-4" />
          <span className="hidden sm:inline">Labs</span>
        </TabsTrigger>
        <TabsTrigger value="imaging" className="gap-2">
          <Image className="h-4 w-4" />
          <span className="hidden sm:inline">Imaging</span>
        </TabsTrigger>
      </TabsList>
      
      <TabsContent value="notes" className="mt-0">
        <PatientNotes
          patientId={patientId}
          notes={notes}
          onSaveNote={onSaveNote}
          isNoteDialogOpen={isNoteDialogOpen}
          setIsNoteDialogOpen={setIsNoteDialogOpen}
          onNoteGenerated={onNoteGenerated}
          isApplyingAI={isApplyingAI}
          onApplyAI={onApplyAI}
        />
      </TabsContent>
      
      <TabsContent value="medications" className="mt-0">
        <PatientMedications medications={medications} />
      </TabsContent>
      
      <TabsContent value="conditions" className="mt-0">
        <PatientConditions conditions={conditions} />
      </TabsContent>
      
      <TabsContent value="labs" className="mt-0">
        <PatientLabs labs={labs} />
      </TabsContent>
      
      <TabsContent value="imaging" className="mt-0">
        <PatientImaging imaging={imaging} />
      </TabsContent>
    </Tabs>
  );
}
