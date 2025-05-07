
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
import { TemplateConfig } from "../GenerationTemplate";

interface SaveTemplateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  template: TemplateConfig;
  onTemplateChange: (template: TemplateConfig) => void;
  onSave: () => void;
}

export function SaveTemplateDialog({
  open,
  onOpenChange,
  template,
  onTemplateChange,
  onSave,
}: SaveTemplateDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Save as Template</DialogTitle>
          <DialogDescription>
            Save your current generation configuration as a reusable template.
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="templateName">Template Name</Label>
            <Input
              id="templateName"
              placeholder="E.g., Elderly Patients"
              value={template.name}
              onChange={(e) => onTemplateChange({...template, name: e.target.value})}
            />
          </div>
          
          <div className="grid gap-2">
            <Label htmlFor="templateDescription">Description (optional)</Label>
            <Textarea
              id="templateDescription"
              placeholder="Describe what this template is for..."
              value={template.description}
              onChange={(e) => onTemplateChange({...template, description: e.target.value})}
              rows={3}
            />
          </div>
          
          <div className="bg-muted p-3 rounded-md">
            <h4 className="text-sm font-medium mb-2">Configuration Summary</h4>
            <ul className="text-sm space-y-1">
              <li><span className="text-muted-foreground">Patients:</span> {template.patientCount}</li>
              <li><span className="text-muted-foreground">Location:</span> {template.location || "Any"}</li>
              <li><span className="text-muted-foreground">Gender:</span> {template.gender || "Any"}</li>
              <li><span className="text-muted-foreground">Age Range:</span> {template.ageMin}-{template.ageMax}</li>
              <li><span className="text-muted-foreground">Modules:</span> {template.modules || "All"}</li>
            </ul>
          </div>
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={onSave}>Save Template</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
