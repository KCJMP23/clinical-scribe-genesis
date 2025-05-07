
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Plus, Library } from "lucide-react";
import { GenerationTemplate, TemplateConfig } from "./GenerationTemplate";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { SaveTemplateDialog } from "./templates/SaveTemplateDialog";
import { TemplateList } from "./templates/TemplateList";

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
        
        // Transform database format to component format
        const formattedTemplates: TemplateConfig[] = data.map(item => ({
          id: item.id,
          name: item.name,
          description: item.description,
          patientCount: item.patientCount,
          location: item.location,
          gender: item.gender,
          ageMin: item.ageMin,
          ageMax: item.ageMax,
          modules: item.modules,
          customInstructions: item.customInstructions,
          createdAt: item.created_at
        }));
        
        setTemplates(formattedTemplates);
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
        user_id: user.id,
        name: newTemplate.name,
        description: newTemplate.description,
        patientCount: newTemplate.patientCount,
        location: newTemplate.location,
        gender: newTemplate.gender,
        ageMin: newTemplate.ageMin,
        ageMax: newTemplate.ageMax,
        modules: newTemplate.modules,
        customInstructions: newTemplate.customInstructions
      };
      
      const { data, error } = await supabase
        .from("generation_templates")
        .insert(templateData)
        .select()
        .single();
        
      if (error) throw error;
      
      const formattedTemplate: TemplateConfig = {
        id: data.id,
        name: data.name,
        description: data.description,
        patientCount: data.patientCount,
        location: data.location,
        gender: data.gender,
        ageMin: data.ageMin,
        ageMax: data.ageMax,
        modules: data.modules,
        customInstructions: data.customInstructions,
        createdAt: data.created_at
      };
      
      setTemplates([formattedTemplate, ...templates]);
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
      
      <TemplateList
        templates={templates}
        isLoading={isLoading}
        onUseTemplate={onSelectTemplate}
        onDeleteTemplate={handleDeleteTemplate}
        onEditTemplate={handleEditTemplate}
        onCreateTemplate={openSaveDialog}
      />
      
      <SaveTemplateDialog
        open={saveDialogOpen}
        onOpenChange={setSaveDialogOpen}
        template={newTemplate}
        onTemplateChange={setNewTemplate}
        onSave={handleSaveTemplate}
      />
    </div>
  );
}
