
import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Library } from "lucide-react";
import { GenerationTemplate, TemplateConfig } from "./GenerationTemplate";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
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

interface TemplateLibraryProps {
  currentConfig: TemplateConfig;
  onSelectTemplate: (template: TemplateConfig) => void;
}

export function TemplateLibrary({ currentConfig, onSelectTemplate }: TemplateLibraryProps) {
  const [templates, setTemplates] = useState<TemplateConfig[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [newTemplate, setNewTemplate] = useState<TemplateConfig>({
    ...currentConfig,
    name: "",
    description: ""
  });
  
  const { user } = useAuth();
  const { toast } = useToast();
  
  // Fetch templates when component mounts
  useEffect(() => {
    if (!user) {
      setIsLoading(false);
      return;
    }
    
    const fetchTemplates = async () => {
      try {
        const { data, error } = await supabase
          .from("generation_templates")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false });
          
        if (error) throw error;
        setTemplates(data);
      } catch (error) {
        console.error("Error fetching templates:", error);
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to load templates."
        });
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchTemplates();
  }, [user, toast]);
  
  const handleSaveTemplate = async () => {
    if (!user) return;
    
    if (!newTemplate.name.trim()) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Template name is required."
      });
      return;
    }
    
    try {
      const templateData = {
        ...newTemplate,
        user_id: user.id
      };
      
      const { data, error } = await supabase
        .from("generation_templates")
        .insert(templateData)
        .select()
        .single();
        
      if (error) throw error;
      
      setTemplates([data, ...templates]);
      setSaveDialogOpen(false);
      
      toast({
        title: "Template saved",
        description: `Template "${newTemplate.name}" has been saved.`
      });
    } catch (error) {
      console.error("Error saving template:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to save template."
      });
    }
  };
  
  const handleDeleteTemplate = async (templateId: string) => {
    try {
      const { error } = await supabase
        .from("generation_templates")
        .delete()
        .eq("id", templateId);
        
      if (error) throw error;
      
      setTemplates(templates.filter(t => t.id !== templateId));
    } catch (error) {
      console.error("Error deleting template:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to delete template."
      });
    }
  };
  
  const handleEditTemplate = async (updatedTemplate: TemplateConfig) => {
    try {
      const { error } = await supabase
        .from("generation_templates")
        .update({
          name: updatedTemplate.name,
          description: updatedTemplate.description
        })
        .eq("id", updatedTemplate.id);
        
      if (error) throw error;
      
      setTemplates(templates.map(t => 
        t.id === updatedTemplate.id ? updatedTemplate : t
      ));
    } catch (error) {
      console.error("Error updating template:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update template."
      });
    }
  };
  
  const openSaveDialog = () => {
    setNewTemplate({
      ...currentConfig,
      name: "",
      description: ""
    });
    setSaveDialogOpen(true);
  };
  
  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-0">
        <div>
          <h2 className="text-xl font-bold flex items-center">
            <Library className="mr-2" size={20} />
            Template Library
          </h2>
          <p className="text-sm text-muted-foreground">Save and reuse your generation configurations</p>
        </div>
        <Button onClick={openSaveDialog}>
          <Plus className="mr-2 h-4 w-4" />
          Save Current as Template
        </Button>
      </div>
      
      {isLoading ? (
        <div className="flex justify-center py-8">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-r-transparent"></div>
        </div>
      ) : templates.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>No Templates Yet</CardTitle>
            <CardDescription>
              Save your current configuration as a template to reuse it later.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center py-8">
            <Button onClick={openSaveDialog}>
              <Plus className="mr-2 h-4 w-4" />
              Create First Template
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {templates.map((template) => (
            <GenerationTemplate
              key={template.id}
              template={template}
              onUse={onSelectTemplate}
              onDelete={handleDeleteTemplate}
              onEdit={handleEditTemplate}
            />
          ))}
        </div>
      )}
      
      {/* Save Template Dialog */}
      <Dialog open={saveDialogOpen} onOpenChange={setSaveDialogOpen}>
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
                value={newTemplate.name}
                onChange={(e) => setNewTemplate({...newTemplate, name: e.target.value})}
              />
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="templateDescription">Description (optional)</Label>
              <Textarea
                id="templateDescription"
                placeholder="Describe what this template is for..."
                value={newTemplate.description}
                onChange={(e) => setNewTemplate({...newTemplate, description: e.target.value})}
                rows={3}
              />
            </div>
            
            <div className="bg-muted p-3 rounded-md">
              <h4 className="text-sm font-medium mb-2">Configuration Summary</h4>
              <ul className="text-sm space-y-1">
                <li><span className="text-muted-foreground">Patients:</span> {newTemplate.patientCount}</li>
                <li><span className="text-muted-foreground">Location:</span> {newTemplate.location || "Any"}</li>
                <li><span className="text-muted-foreground">Gender:</span> {newTemplate.gender || "Any"}</li>
                <li><span className="text-muted-foreground">Age Range:</span> {newTemplate.ageMin}-{newTemplate.ageMax}</li>
                <li><span className="text-muted-foreground">Modules:</span> {newTemplate.modules || "All"}</li>
              </ul>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setSaveDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSaveTemplate}>Save Template</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
