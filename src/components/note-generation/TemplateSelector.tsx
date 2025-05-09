
import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getDefaultTemplates, getTemplateById, NoteTemplate } from "@/services/NoteTemplateService";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

interface TemplateSelectorProps {
  onSelectTemplate: (template: NoteTemplate) => void;
  className?: string;
}

export function TemplateSelector({ onSelectTemplate, className }: TemplateSelectorProps) {
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("");
  const templates = getDefaultTemplates();
  
  const handleSelectTemplate = () => {
    const template = templates.find(t => t.id === selectedTemplateId);
    if (template) {
      onSelectTemplate(template);
    }
  };
  
  return (
    <div className={className}>
      <Card>
        <CardHeader>
          <CardTitle>Note Templates</CardTitle>
          <CardDescription>
            Select a template for generating clinical notes
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="template-select">Template Type</Label>
            <Select 
              value={selectedTemplateId} 
              onValueChange={setSelectedTemplateId}
            >
              <SelectTrigger id="template-select" className="w-full">
                <SelectValue placeholder="Select a template" />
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
          
          {selectedTemplateId && (
            <>
              <div className="space-y-2">
                <h4 className="text-sm font-medium">Template Preview</h4>
                <div className="p-3 bg-muted rounded-md overflow-hidden text-sm">
                  <Accordion type="single" collapsible>
                    <AccordionItem value="preview">
                      <AccordionTrigger className="text-xs">View template structure</AccordionTrigger>
                      <AccordionContent>
                        <pre className="whitespace-pre-wrap text-xs overflow-auto max-h-56">
                          {templates.find(t => t.id === selectedTemplateId)?.template}
                        </pre>
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                </div>
              </div>
              
              <div>
                <Button 
                  onClick={handleSelectTemplate} 
                  className="w-full"
                >
                  Use This Template
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
