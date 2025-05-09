
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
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
    <div className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="custom-instructions">Custom Instructions</Label>
        <Textarea
          id="custom-instructions"
          placeholder="Add any specific instructions for the AI (e.g., focus on cardiac symptoms, include recent lab values)"
          value={customInstructions}
          onChange={(e) => onCustomInstructionsChange(e.target.value)}
          rows={6}
          className="resize-none"
        />
      </div>

      <Button
        onClick={onGenerate}
        disabled={!selectedNoteType || isGenerating}
        className="w-full"
      >
        {isGenerating ? "Generating..." : "Generate Note with Custom Instructions"}
      </Button>
    </div>
  );
}
