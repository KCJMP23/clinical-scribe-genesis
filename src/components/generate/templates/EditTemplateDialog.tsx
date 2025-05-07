
import { Button } from "@/components/ui/button";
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
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { TemplateConfig } from "../GenerationTemplate";

interface EditTemplateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  template: TemplateConfig;
  onSave: (template: TemplateConfig) => void;
}

export function EditTemplateDialog({ 
  open, 
  onOpenChange, 
  template, 
  onSave 
}: EditTemplateDialogProps) {
  const [editedTemplate, setEditedTemplate] = useState<TemplateConfig>(template);

  const handleSave = () => {
    onSave(editedTemplate);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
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
            <Textarea
              id="description" 
              value={editedTemplate.description} 
              onChange={(e) => setEditedTemplate({...editedTemplate, description: e.target.value})}
              rows={3}
            />
          </div>
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSave}>Save Changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
