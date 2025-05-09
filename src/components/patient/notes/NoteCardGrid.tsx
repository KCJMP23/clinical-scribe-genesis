
import { Note } from "@/hooks/usePatientData";
import { NoteCard } from "./NoteCard";
import { ClinicalEntityExtraction } from "@/components/note-generation/ClinicalEntityExtraction";

interface NoteCardGridProps {
  notes: Note[];
  editNoteId: string | null;
  selectedNoteId: string | null;
  extractedEntities: any[];
  onEditNote: (note: Note) => void;
  onSaveNote: (noteId: string, content: string) => Promise<void>;
  onSelectNote: (noteId: string | null) => void;
  onEntitiesExtracted: (entities: any[]) => void;
}

export function NoteCardGrid({
  notes,
  editNoteId,
  selectedNoteId,
  extractedEntities,
  onEditNote,
  onSaveNote,
  onSelectNote,
  onEntitiesExtracted
}: NoteCardGridProps) {
  return (
    <div className="grid md:grid-cols-3 gap-4">
      <div className="md:col-span-2 space-y-4">
        {notes.map((note) => (
          <NoteCard
            key={note.id}
            note={note}
            editNoteId={editNoteId}
            selectedNoteId={selectedNoteId}
            extractedEntities={extractedEntities}
            onEditNote={onEditNote}
            onSaveNote={onSaveNote}
            onSelectNote={onSelectNote}
          />
        ))}
      </div>
      
      <div>
        {selectedNoteId && (
          <ClinicalEntityExtraction 
            noteId={selectedNoteId} 
            noteContent={notes.find(n => n.id === selectedNoteId)?.content}
            onEntitiesExtracted={onEntitiesExtracted}
          />
        )}
      </div>
    </div>
  );
}
