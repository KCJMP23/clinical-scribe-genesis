
import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { NoteTemplate } from "@/services/NoteTemplateService";
import { BasicNoteTab } from "./tabs/BasicNoteTab";
import { TemplatesTab } from "./tabs/TemplatesTab";
import { AdvancedTab } from "./tabs/AdvancedTab";
import { NOTE_TYPES } from "./NoteTypeOptions";

interface NoteGeneratorProps {
  patientId: string;
  onNoteGenerated?: () => void;
  onNoteTypeChange?: (noteType: string) => void;
}

export function NoteGenerator({ patientId, onNoteGenerated, onNoteTypeChange }: NoteGeneratorProps) {
  const [selectedNoteType, setSelectedNoteType] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [useAdvancedOptions, setUseAdvancedOptions] = useState(false);
  const [customInstructions, setCustomInstructions] = useState("");
  const [activeTab, setActiveTab] = useState("basic");
  const [selectedTemplate, setSelectedTemplate] = useState<NoteTemplate | null>(null);
  const { toast } = useToast();
  const { user } = useAuth();

  // Fetch user's default note type preference
  useEffect(() => {
    const fetchDefaultNoteType = async () => {
      if (!user) return;
      
      try {
        // Check if user_preferences table exists
        let preferenceData = null;
        let error = null;
        
        try {
          // Try to fetch from user_preferences first
          const result = await supabase
            .from('user_preferences')
            .select('settings')
            .eq('user_id', user.id)
            .maybeSingle();
            
          preferenceData = result.data;
          error = result.error;
        } catch (e) {
          console.error("Error fetching from user_preferences:", e);
          // If user_preferences doesn't exist, default to the first note type
          setSelectedNoteType(NOTE_TYPES[0].id);
          if (onNoteTypeChange) {
            onNoteTypeChange(NOTE_TYPES[0].id);
          }
          return;
        }
          
        if (preferenceData?.settings?.defaultNoteType && !error) {
          setSelectedNoteType(preferenceData.settings.defaultNoteType);
          if (onNoteTypeChange) {
            onNoteTypeChange(preferenceData.settings.defaultNoteType);
          }
        } else {
          // If no preference found or error, set to first note type
          setSelectedNoteType(NOTE_TYPES[0].id);
          if (onNoteTypeChange) {
            onNoteTypeChange(NOTE_TYPES[0].id);
          }
        }
      } catch (error) {
        console.error("Error fetching note type preferences:", error);
        // Set default if error
        setSelectedNoteType(NOTE_TYPES[0].id);
        if (onNoteTypeChange) {
          onNoteTypeChange(NOTE_TYPES[0].id);
        }
      }
    };
    
    fetchDefaultNoteType();
  }, [user, onNoteTypeChange]);

  const handleNoteTypeChange = (value: string) => {
    setSelectedNoteType(value);
    if (onNoteTypeChange) {
      onNoteTypeChange(value);
    }
  };

  const handleSelectTemplate = (template: NoteTemplate) => {
    setSelectedTemplate(template);
    toast({
      title: "Template selected",
      description: `Using ${template.name} template`,
    });
  };

  const generateNote = async () => {
    if (!selectedNoteType) {
      toast({
        title: "Note type required",
        description: "Please select a note type before generating.",
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);

    try {
      // Get user preferences for detail level if available
      let detailLevel = "medium"; // Default
      
      if (user) {
        try {
          // Try to fetch from user_preferences
          const result = await supabase
            .from('user_preferences')
            .select('settings')
            .eq('user_id', user.id)
            .maybeSingle();
            
          if (result.data?.settings?.detailLevel) {
            detailLevel = result.data.settings.detailLevel;
          }
        } catch (e) {
          console.error("Error fetching detail level:", e);
        }
      }
      
      // Prepare the request payload
      const requestPayload: any = {
        patientId,
        noteType: selectedNoteType,
        detailLevel
      };
      
      // Add template information if selected
      if (selectedTemplate) {
        requestPayload.template = {
          id: selectedTemplate.id,
          name: selectedTemplate.name
        };
      }
      
      // Add advanced options if enabled
      if (useAdvancedOptions && customInstructions.trim()) {
        requestPayload.customInstructions = customInstructions.trim();
      }
      
      // Call the edge function
      const { data, error } = await supabase.functions.invoke("generate-clinical-note", {
        body: requestPayload,
      });

      if (error) {
        throw new Error(error.message);
      }

      if (data.error) {
        throw new Error(data.error);
      }

      toast({
        title: "Note generated successfully",
        description: `A new ${selectedNoteType} has been created.`,
      });
      
      if (onNoteGenerated) {
        onNoteGenerated();
      }
    } catch (error: any) {
      console.error("Error generating note:", error);
      toast({
        title: "Failed to generate note",
        description: error.message || "An unknown error occurred",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Generate Clinical Note</CardTitle>
        <CardDescription>
          Create an AI-generated clinical note for this patient
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-4">
            <TabsTrigger value="basic">Basic</TabsTrigger>
            <TabsTrigger value="templates">Templates</TabsTrigger>
            <TabsTrigger value="advanced">Advanced</TabsTrigger>
          </TabsList>
          
          <TabsContent value="basic">
            <BasicNoteTab 
              selectedNoteType={selectedNoteType}
              onNoteTypeChange={handleNoteTypeChange}
              useAdvancedOptions={useAdvancedOptions}
              onAdvancedOptionsChange={setUseAdvancedOptions}
              isGenerating={isGenerating}
              onGenerate={generateNote}
            />
          </TabsContent>
          
          <TabsContent value="templates">
            <TemplatesTab 
              selectedTemplate={selectedTemplate}
              onSelectTemplate={handleSelectTemplate}
              selectedNoteType={selectedNoteType}
              isGenerating={isGenerating}
              onGenerate={generateNote}
            />
          </TabsContent>
          
          <TabsContent value="advanced">
            <AdvancedTab 
              customInstructions={customInstructions}
              onCustomInstructionsChange={setCustomInstructions}
              selectedNoteType={selectedNoteType}
              isGenerating={isGenerating}
              onGenerate={generateNote}
            />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
