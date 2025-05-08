
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

interface NoteEditorFieldProps {
  content: string;
  onContentChange: (content: string) => void;
  useAiLearning: boolean;
  onAiLearningChange: (value: boolean) => void;
}

export function NoteEditorField({ 
  content, 
  onContentChange, 
  useAiLearning, 
  onAiLearningChange 
}: NoteEditorFieldProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label htmlFor="content" className="text-base font-medium">
          Edit Note
        </Label>
        <div className="flex items-center space-x-2">
          <Label htmlFor="ai-learning" className="text-sm">
            AI Learning
          </Label>
          <Switch
            id="ai-learning"
            checked={useAiLearning}
            onCheckedChange={onAiLearningChange}
          />
        </div>
      </div>
      <Textarea
        id="content"
        value={content}
        onChange={(e) => onContentChange(e.target.value)}
        className="min-h-[300px] font-mono text-sm"
      />
    </div>
  );
}
