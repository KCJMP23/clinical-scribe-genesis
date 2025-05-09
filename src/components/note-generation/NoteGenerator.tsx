
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { NoteTemplate } from "@/services/NoteTemplateService";
import { NOTE_TYPES } from "./NoteTypeOptions";
import { TabsContainer } from "./generator-components/TabsContainer";
import { generateNoteRequest } from "./generator-components/NoteGenerationService";

interface NoteGeneratorProps {
  patientId: string;
  onNoteGenerated?: () => void;
  onNoteTypeChange?: (noteType: string) => void;
}

export function NoteGenerator({ 
  patientId, 
  onNoteGenerated, 
  onNoteTypeChange 
}: NoteGeneratorProps) {
  const [selectedNoteType, setSelectedNoteType] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [useAdvancedOptions, setUseAdvancedOptions] = useState(false);
  const [customInstructions, setCustomInstructions] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState<NoteTemplate | null>(null);
  const { toast } = useToast();
  const { user } = useAuth();

  // Fetch user's default note type preference
  useEffect(() => {
    const fetchDefaultNoteType = async () => {
      if (!user) return;
      
      try {
        // Set default note type
        const defaultNoteType = NOTE_TYPES[0].id;
        setSelectedNoteType(defaultNoteType);
        
        if (onNoteTypeChange) {
          onNoteTypeChange(defaultNoteType);
        }
      } catch (error) {
        console.error("Error setting default note type:", error);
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
      // Generate the note using our service
      await generateNoteRequest({
        patientId,
        noteType: selectedNoteType,
        template: selectedTemplate,
        customInstructions: useAdvancedOptions ? customInstructions : ""
      });
      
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
    <TabsContainer
      selectedNoteType={selectedNoteType}
      onNoteTypeChange={handleNoteTypeChange}
      useAdvancedOptions={useAdvancedOptions}
      onAdvancedOptionsChange={setUseAdvancedOptions}
      customInstructions={customInstructions}
      onCustomInstructionsChange={setCustomInstructions}
      selectedTemplate={selectedTemplate}
      onSelectTemplate={handleSelectTemplate}
      isGenerating={isGenerating}
      onGenerate={generateNote}
      patientId={patientId}
    />
  );
}
