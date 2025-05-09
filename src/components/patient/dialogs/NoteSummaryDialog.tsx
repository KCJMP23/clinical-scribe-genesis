
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import { NoteSummarizer } from "@/components/note-generation/NoteSummarizer";

interface NoteSummaryDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  selectedNoteId: string | null;
  selectedNoteContent: string | null;
  patientId: string | undefined;
}

export function NoteSummaryDialog({
  isOpen,
  onOpenChange,
  selectedNoteId,
  selectedNoteContent,
  patientId
}: NoteSummaryDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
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
            patientId={patientId}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
