
import { Check } from "lucide-react";
import { format } from "date-fns";

interface Note {
  id: string;
  patient_id: string;
  type: string;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
}

interface NoteItemProps {
  note: Note;
  isOpen: boolean;
  isActive: boolean;
  onClick: () => void;
}

export function NoteItem({ note, isOpen, isActive, onClick }: NoteItemProps) {
  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'MMM d, yyyy');
    } catch (e) {
      return dateString;
    }
  };

  return (
    <div 
      className={`p-2 border rounded-md cursor-pointer hover:bg-muted/30 flex justify-between items-center ${
        isActive ? 'bg-muted/50 border-primary' : ''
      }`}
      onClick={onClick}
    >
      <div>
        <div className="font-medium">{note.title}</div>
        <div className="text-xs text-muted-foreground">
          {note.type} • {formatDate(note.created_at)}
        </div>
      </div>
      {isOpen && (
        <div className="text-xs text-primary flex items-center">
          <Check className="h-3 w-3 mr-1" />
          Open
        </div>
      )}
    </div>
  );
}
