
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { TemplateSelector } from "@/components/note-generation/TemplateSelector";
import { NoteTemplate } from "@/services/NoteTemplateService";

interface TemplatesTabProps {
  selectedTemplate: NoteTemplate | null;
  onSelectTemplate: (template: NoteTemplate) => void;
  selectedNoteType: string;
  isGenerating: boolean;
  onGenerate: () => void;
}

export function TemplatesTab({
  selectedTemplate,
  onSelectTemplate,
  selectedNoteType,
  isGenerating,
  onGenerate
}: TemplatesTabProps) {
  return (
    <div className="space-y-6">
      <TemplateSelector onSelectTemplate={onSelectTemplate} className="mb-6" />
      
      {selectedTemplate && (
        <div className="space-y-4">
          <div>
            <Label>Selected Template</Label>
            <div className="mt-1 p-2 bg-muted rounded-md text-sm">
              {selectedTemplate.name}
            </div>
          </div>

          <Button
            onClick={onGenerate}
            disabled={!selectedNoteType || isGenerating}
            className="w-full"
          >
            {isGenerating ? "Generating..." : "Generate Note with Template"}
          </Button>
        </div>
      )}
    </div>
  );
}
