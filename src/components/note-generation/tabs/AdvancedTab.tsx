
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";

interface AdvancedTabProps {
  customInstructions: string;
  onCustomInstructionsChange: (value: string) => void;
  selectedNoteType: string;
  isGenerating: boolean;
  onGenerate: () => void;
}

export function AdvancedTab({
  customInstructions,
  onCustomInstructionsChange,
  selectedNoteType,
  isGenerating,
  onGenerate
}: AdvancedTabProps) {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <label className="block text-sm font-medium mb-1">Custom Instructions</label>
        <Textarea
          placeholder="Add custom instructions for the AI model (e.g., Include specific language, emphasize certain conditions, or specify writing style)"
          value={customInstructions}
          onChange={(e) => onCustomInstructionsChange(e.target.value)}
          className="min-h-[120px]"
        />
      </div>
      
      <Button 
        onClick={onGenerate} 
        disabled={isGenerating || !selectedNoteType}
        className="w-full mt-2"
      >
        {isGenerating ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Generating with Custom Options...
          </>
        ) : (
          'Generate Note with Custom Options'
        )}
      </Button>
    </div>
  );
}
