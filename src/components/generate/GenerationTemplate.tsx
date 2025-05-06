
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Copy, Edit, Trash2 } from "lucide-react";
import { useState } from "react";
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

export interface TemplateConfig {
  id?: string;
  name: string;
  description: string;
  patientCount: string;
  location: string;
  gender: string;
  ageMin: string;
  ageMax: string;
  modules: string;
  customInstructions: string;
  createdAt?: string;
}

interface GenerationTemplateProps {
  template: TemplateConfig;
  onUse: (template: TemplateConfig) => void;
  onDelete: (templateId: string) => void;
  onEdit: (template: TemplateConfig) => void;
}

export function GenerationTemplate({ template, onUse, onDelete, onEdit }: GenerationTemplateProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editedTemplate, setEditedTemplate] = useState<TemplateConfig>(template);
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
  
  const handleEdit = () => {
    onEdit(editedTemplate);
    setEditMode(false);
    toast({
      title: "Template updated",
      description: `'${editedTemplate.name}' has been updated.`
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

      {/* Edit Template Dialog */}
      <Dialog open={editMode} onOpenChange={setEditMode}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Template</DialogTitle>
            <DialogDescription>
              Update the details for this generation template.
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Template Name</Label>
              <Input 
                id="name" 
                value={editedTemplate.name} 
                onChange={(e) => setEditedTemplate({...editedTemplate, name: e.target.value})}
              />
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="description">Description</Label>
              <Input 
                id="description" 
                value={editedTemplate.description} 
                onChange={(e) => setEditedTemplate({...editedTemplate, description: e.target.value})}
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditMode(false)}>Cancel</Button>
            <Button onClick={handleEdit}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirm Delete Dialog */}
      <Dialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm Deletion</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete the template "{template.name}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmDelete(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete}>Delete Template</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
