
import { Button } from "@/components/ui/button";
import { Brain, Plus } from "lucide-react";

interface NoteControlsProps {
  onGenerateNote: () => void;
  onApplyAI: () => void;
  isApplyingAI: boolean;
  hasNotes: boolean;
}

export function NoteControls({ 
  onGenerateNote, 
  onApplyAI, 
  isApplyingAI, 
  hasNotes 
}: NoteControlsProps) {
  return (
    <div className="flex justify-between mb-4 flex-wrap gap-2">
      <Button 
        variant="outline" 
        size="sm" 
        onClick={onApplyAI}
        disabled={isApplyingAI || !hasNotes}
        className="flex items-center gap-1.5"
      >
        {isApplyingAI ? (
          <>
            <div className="animate-spin h-4 w-4" />
            Applying AI...
          </>
        ) : (
          <>
            <Brain className="h-4 w-4" />
            Auto-Enhance All Notes
          </>
        )}
      </Button>

      <Button 
        variant="default" 
        size="sm" 
        onClick={onGenerateNote}
        className="flex items-center gap-1.5"
      >
        <Plus className="h-4 w-4" />
        Generate New Note
      </Button>
    </div>
  );
}
