
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Copy, Edit, Trash2 } from "lucide-react";
import { TemplateConfig } from "../GenerationTemplate";
import { useState } from "react";
import { ConfirmDeleteDialog } from "./ConfirmDeleteDialog";
import { EditTemplateDialog } from "./EditTemplateDialog";
import { useToast } from "@/hooks/use-toast";

interface TemplateItemProps {
  template: TemplateConfig;
  onUse: (template: TemplateConfig) => void;
  onDelete: (templateId: string) => void;
  onEdit: (template: TemplateConfig) => void;
}

export function TemplateItem({ template, onUse, onDelete, onEdit }: TemplateItemProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const { toast } = useToast();
  
  const handleUse = () => {
    onUse(template);
    toast({
      title: "Template applied",
      description: `'${template.name}' configuration has been applied.`
    });
  };
  
  const handleDelete = () => {
    onDelete(template.id!);
    setConfirmDelete(false);
    toast({
      title: "Template deleted",
      description: `'${template.name}' has been deleted.`
    });
  };
  
  return (
    <>
      <Card className="border hover:border-primary/50 transition-colors">
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-lg">{template.name}</CardTitle>
              <CardDescription className="line-clamp-2 mt-1">
                {template.description || "No description provided"}
              </CardDescription>
            </div>
            <Badge variant="outline">
              {template.patientCount} {parseInt(template.patientCount) === 1 ? "patient" : "patients"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="grid grid-cols-2 gap-x-4 gap-y-1">
            <div>
              <span className="text-muted-foreground">Location:</span>{" "}
              <span className="font-medium">{template.location || "Any"}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Gender:</span>{" "}
              <span className="font-medium">{template.gender || "Any"}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Age Range:</span>{" "}
              <span className="font-medium">{template.ageMin} - {template.ageMax}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Modules:</span>{" "}
              <span className="font-medium">{template.modules || "All"}</span>
            </div>
          </div>
          
          {template.customInstructions && (
            <div className="pt-1">
              <span className="text-muted-foreground">Custom Instructions:</span>
              <p className="line-clamp-2 italic text-xs mt-1">{template.customInstructions}</p>
            </div>
          )}
        </CardContent>
        <CardFooter className="justify-between border-t bg-muted/50 px-6 py-3">
          <div className="text-xs text-muted-foreground">
            {template.createdAt && `Created: ${new Date(template.createdAt).toLocaleDateString()}`}
          </div>
          <div className="flex space-x-2">
            <Button size="sm" variant="outline" onClick={() => setEditMode(true)}>
              <Edit className="h-4 w-4 mr-1" /> Edit
            </Button>
            <Button size="sm" variant="outline" onClick={handleUse}>
              <Copy className="h-4 w-4 mr-1" /> Use
            </Button>
            <Button size="sm" variant="outline" onClick={() => setConfirmDelete(true)} className="text-destructive hover:text-destructive">
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </CardFooter>
      </Card>

      {/* Delete/Edit Dialogs */}
      <ConfirmDeleteDialog 
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        templateName={template.name}
        onDelete={handleDelete}
      />
      
      <EditTemplateDialog 
        open={editMode}
        onOpenChange={setEditMode}
        template={template}
        onSave={onEdit}
      />
    </>
  );
}
