
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface NoteTabProps {
  noteId: string;
  title: string;
  isActive: boolean;
  isEdited: boolean;
  onActivate: (noteId: string) => void;
  onClose: (noteId: string) => void;
}

export function NoteTab({ 
  noteId, 
  title, 
  isActive, 
  isEdited, 
  onActivate, 
  onClose 
}: NoteTabProps) {
  return (
    <div 
      className={`flex items-center px-3 py-1.5 rounded-md text-sm cursor-pointer ${
        isActive 
          ? 'bg-white dark:bg-slate-800 shadow-sm border' 
          : 'hover:bg-muted'
      }`}
      onClick={() => onActivate(noteId)}
    >
      <span className={`mr-1 ${isEdited ? 'text-amber-500' : ''}`}>
        {title}
      </span>
      <button 
        className="ml-2 text-muted-foreground hover:text-foreground"
        onClick={(e) => {
          e.stopPropagation();
          onClose(noteId);
        }}
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
