
import { TemplateConfig } from "../GenerationTemplate";
import { TemplateItem } from "./TemplateItem";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

interface TemplateListProps {
  templates: TemplateConfig[];
  isLoading: boolean;
  onUseTemplate: (template: TemplateConfig) => void;
  onDeleteTemplate: (templateId: string) => void;
  onEditTemplate: (template: TemplateConfig) => void;
  onCreateTemplate: () => void;
}

export function TemplateList({
  templates,
  isLoading,
  onUseTemplate,
  onDeleteTemplate,
  onEditTemplate,
  onCreateTemplate
}: TemplateListProps) {
  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-r-transparent"></div>
      </div>
    );
  }
  
  if (templates.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>No Templates Yet</CardTitle>
          <CardDescription>
            Save your current configuration as a template to reuse it later.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center py-8">
          <Button onClick={onCreateTemplate}>
            <Plus className="mr-2 h-4 w-4" />
            Create First Template
          </Button>
        </CardContent>
      </Card>
    );
  }
  
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {templates.map((template) => (
        <TemplateItem
          key={template.id}
          template={template}
          onUse={onUseTemplate}
          onDelete={onDeleteTemplate}
          onEdit={onEditTemplate}
        />
      ))}
    </div>
  );
}
