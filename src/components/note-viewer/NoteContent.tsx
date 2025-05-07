
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Eye, PenSquare, Save, X } from "lucide-react";
import { ClinicalEntityHighlighter } from "@/components/note-generation/ClinicalEntityHighlighter";

interface Note {
  id: string;
  patient_id: string;
  type: string;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
}

interface NoteContentProps {
  note: Note | null;
  isEditing: boolean;
  editedContent: string;
  isSaving: boolean;
  extractedEntities?: any[];
  onContentChange: (content: string) => void;
  onToggleEdit: () => void;
  onSave: () => void;
  onExtractEntities: () => void;
}

export function NoteContent({ 
  note, 
  isEditing, 
  editedContent, 
  isSaving,
  extractedEntities,
  onContentChange, 
  onToggleEdit, 
  onSave,
  onExtractEntities
}: NoteContentProps) {
  if (!note) {
    return (
      <div className="flex items-center justify-center h-full p-8 text-center text-muted-foreground">
        <div>
          No note selected. Click on a note below to open it.
        </div>
      </div>
    );
  }

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-3">
        <h3 className="font-medium text-lg">{note.title}</h3>
        <div className="flex gap-2">
          {!isEditing && (
            <Button 
              variant="outline" 
              size="sm"
              onClick={onExtractEntities}
              className="flex items-center gap-1.5"
            >
              <Eye className="h-4 w-4" />
              Analyze
            </Button>
          )}
          
          <Button 
            variant={isEditing ? "secondary" : "outline"} 
            size="sm"
            onClick={onToggleEdit}
            className="flex items-center gap-1.5"
          >
            {isEditing ? (
              <>
                <X className="h-4 w-4" />
                Cancel
              </>
            ) : (
              <>
                <PenSquare className="h-4 w-4" />
                Edit
              </>
            )}
          </Button>
          
          {isEditing && (
            <Button 
              variant="default" 
              size="sm"
              disabled={isSaving}
              onClick={onSave}
              className="flex items-center gap-1.5"
            >
              {isSaving ? (
                <>
                  <div className="animate-spin h-4 w-4" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Save
                </>
              )}
            </Button>
          )}
        </div>
      </div>
      
      {isEditing ? (
        <Textarea
          value={editedContent}
          onChange={(e) => onContentChange(e.target.value)}
          className="min-h-[300px] font-mono text-sm"
        />
      ) : extractedEntities ? (
        <ClinicalEntityHighlighter 
          content={note.content}
          entities={extractedEntities}
        />
      ) : (
        <div className="whitespace-pre-line">{note.content}</div>
      )}
    </div>
  );
}
