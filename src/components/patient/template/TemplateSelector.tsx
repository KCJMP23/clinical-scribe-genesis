
import { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getDefaultTemplates, NoteTemplate } from "@/services/NoteTemplateService";

interface TemplateSelectorProps {
  onTemplateSelect: (template: NoteTemplate | null) => void;
  selectedTemplate: NoteTemplate | null;
}

export function TemplateSelector({ onTemplateSelect, selectedTemplate }: TemplateSelectorProps) {
  const templates = getDefaultTemplates();
  
  const handleTemplateChange = (templateId: string) => {
    const template = templates.find(t => t.id === templateId) || null;
    onTemplateSelect(template);
  };
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Template-Based Note Generation</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <Label htmlFor="template-select">Select Template</Label>
            <Select onValueChange={handleTemplateChange} value={selectedTemplate?.id}>
              <SelectTrigger id="template-select">
                <SelectValue placeholder="Choose a template" />
              </SelectTrigger>
              <SelectContent>
                {templates.map(template => (
                  <SelectItem key={template.id} value={template.id}>
                    {template.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          {selectedTemplate && (
            <div className="p-3 bg-muted/30 rounded-md">
              <p className="text-sm font-medium">{selectedTemplate.name}</p>
              <p className="text-xs text-muted-foreground">{selectedTemplate.description}</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
