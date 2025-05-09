
import { useState } from "react";
import { NoteControls } from "./notes/NoteControls";
import { NoteCardGrid } from "./notes/NoteCardGrid";
import { EmptyNotes } from "./notes/EmptyNotes";
import { NoteGenerationDialog } from "./notes/NoteGenerationDialog";
import { Note } from "@/hooks/usePatientData";

interface PatientNotesProps {
  patientId: string;
  notes: Note[];
  onSaveNote: (noteId: string, content: string) => Promise<void>;
  isNoteDialogOpen: boolean;
  setIsNoteDialogOpen: (open: boolean) => void;
  onNoteGenerated: () => void;
  isApplyingAI: boolean;
  onApplyAI: () => Promise<void>;
}

export function PatientNotes({ 
  patientId, 
  notes, 
  onSaveNote,
  isNoteDialogOpen, 
  setIsNoteDialogOpen, 
  onNoteGenerated,
  isApplyingAI,
  onApplyAI
}: PatientNotesProps) {
  const [editNoteId, setEditNoteId] = useState<string | null>(null);
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [extractedEntities, setExtractedEntities] = useState<any[]>([]);

  const handleEditNote = (note: Note) => {
    setEditNoteId(note.id);
  };

  return (
    <>
      <NoteControls 
        onGenerateNote={() => setIsNoteDialogOpen(true)}
        onApplyAI={onApplyAI}
        isApplyingAI={isApplyingAI}
        hasNotes={notes.length > 0}
      />
      
      {notes.length > 0 ? (
        <NoteCardGrid 
          notes={notes}
          editNoteId={editNoteId}
          selectedNoteId={selectedNoteId}
          extractedEntities={extractedEntities}
          onEditNote={handleEditNote}
          onSaveNote={async (noteId, content) => {
            await onSaveNote(noteId, content);
            setEditNoteId(null);
          }}
          onSelectNote={setSelectedNoteId}
          onEntitiesExtracted={setExtractedEntities}
        />
      ) : (
        <EmptyNotes onGenerateNote={() => setIsNoteDialogOpen(true)} />
      )}
      
      <NoteGenerationDialog 
        isOpen={isNoteDialogOpen}
        onOpenChange={setIsNoteDialogOpen}
        patientId={patientId}
        onNoteGenerated={onNoteGenerated}
      />
    </>
  );
}
