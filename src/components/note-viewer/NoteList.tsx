
import { NoteItem } from "./NoteItem";

interface Note {
  id: string;
  patient_id: string;
  type: string;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
}

interface NoteListProps {
  notes: Note[];
  openTabs: string[];
  activeTab: string | null;
  onNoteSelect: (note: Note) => void;
  selectedNote?: Note | null;
}

export function NoteList({ notes, openTabs, activeTab, onNoteSelect, selectedNote }: NoteListProps) {
  return (
    <div className="border-t p-4">
      <h4 className="font-medium mb-2">Available Notes ({notes.length})</h4>
      <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
        {notes.map(note => {
          const isOpen = openTabs.includes(note.id);
          const isActive = activeTab === note.id;
          
          return (
            <NoteItem
              key={note.id}
              note={note}
              isOpen={isOpen}
              isActive={isActive}
              onClick={() => onNoteSelect(note)}
            />
          );
        })}
        
        {notes.length === 0 && (
          <div className="text-center text-muted-foreground p-4">
            No notes available for this patient.
          </div>
        )}
      </div>
    </div>
  );
}
