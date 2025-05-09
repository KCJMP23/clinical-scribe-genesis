
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import { NoteGenerator } from "@/components/note-generation/NoteGenerator";

interface NoteGenerationDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  patientId: string;
  onNoteGenerated: () => void;
}

export function NoteGenerationDialog({
  isOpen,
  onOpenChange,
  patientId,
  onNoteGenerated
}: NoteGenerationDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Generate Clinical Note</DialogTitle>
        </DialogHeader>
        {patientId && (
          <NoteGenerator 
            patientId={patientId} 
            onNoteGenerated={onNoteGenerated}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
