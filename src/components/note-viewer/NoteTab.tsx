
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface NoteTabProps {
  noteId: string;
  title: string;
  patientName?: string;
  isActive: boolean;
  isEdited: boolean;
  onActivate: (noteId: string) => void;
  onClose: (noteId: string) => void;
}

export function NoteTab({ 
  noteId, 
  title, 
  patientName, 
  isActive, 
  isEdited, 
  onActivate, 
  onClose 
}: NoteTabProps) {
  // Determine what to display on tab - prefer patient name when available
  const tabText = patientName || title;
  
  // If we have both patient name and title/type, show the type in a smaller format
  const hasDetailedInfo = patientName && title;
  
  return (
    <div 
      className={cn(
        "flex items-center px-3 py-1.5 rounded-md text-sm cursor-pointer",
        isActive 
          ? 'bg-white dark:bg-slate-800 shadow-sm border' 
          : 'hover:bg-muted'
      )}
      onClick={() => onActivate(noteId)}
    >
      <div className="flex flex-col mr-1">
        {/* Main tab text - either patient name or title */}
        <span className={cn(isEdited ? 'text-amber-500 font-medium' : '')}>
          {tabText}
        </span>
        
        {/* Optional secondary text showing note type if patient name is shown as primary */}
        {hasDetailedInfo && (
          <span className="text-xs text-muted-foreground">
            {title}
          </span>
        )}
      </div>
      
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
