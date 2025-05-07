
import { Button } from "@/components/ui/button";
import { Loader2, Save } from "lucide-react";
import { TemplateSelector } from "../TemplateSelector";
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
    <div className="space-y-4">
      <TemplateSelector onSelectTemplate={onSelectTemplate} />
      
      {selectedTemplate && (
        <div className="p-3 border rounded-lg bg-muted/20">
          <div className="text-sm font-medium">Selected template:</div>
          <div className="text-sm">{selectedTemplate.name}</div>
          <div className="text-xs text-muted-foreground">{selectedTemplate.description}</div>
        </div>
      )}
      
      <Button 
        onClick={onGenerate} 
        disabled={isGenerating || !selectedNoteType}
        className="w-full"
      >
        {isGenerating ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Generating with Template...
          </>
        ) : (
          `Generate ${selectedNoteType} Using Template`
        )}
      </Button>
    </div>
  );
}
