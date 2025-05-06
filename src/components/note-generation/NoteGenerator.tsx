
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

interface NoteGeneratorProps {
  patientId: string;
  onNoteGenerated?: () => void;
  onNoteTypeChange?: (noteType: string) => void;
}

const NOTE_TYPES = [
  { id: "SOAP Note", label: "SOAP Note" },
  { id: "Progress Note", label: "Progress Note" },
  { id: "H&P", label: "History & Physical (H&P)" },
  { id: "Discharge Summary", label: "Discharge Summary" },
  { id: "Radiology Report", label: "Radiology Report" },
  { id: "Operative Report", label: "Operative Report" },
  { id: "Consultation Note", label: "Consultation Note" },
  { id: "Echocardiogram Report", label: "Echocardiogram (Echo) Report" },
];

export function NoteGenerator({ patientId, onNoteGenerated, onNoteTypeChange }: NoteGeneratorProps) {
  const [selectedNoteType, setSelectedNoteType] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();

  // Fetch user's default note type preference
  useEffect(() => {
    const fetchDefaultNoteType = async () => {
      if (!user) return;
      
      try {
        const { data, error } = await supabase
          .from('preferences')
          .select('generation')
          .eq('user_id', user.id)
          .single();
          
        if (data?.generation?.defaultNoteType && !error) {
          setSelectedNoteType(data.generation.defaultNoteType);
          if (onNoteTypeChange) {
            onNoteTypeChange(data.generation.defaultNoteType);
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
        const { data } = await supabase
          .from('preferences')
          .select('generation')
          .eq('user_id', user.id)
          .single();
          
        if (data?.generation?.detailLevel) {
          detailLevel = data.generation.detailLevel;
        }
      }
      
      const { data, error } = await supabase.functions.invoke("generate-clinical-note", {
        body: {
          patientId,
          noteType: selectedNoteType,
          detailLevel,
        },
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
        <div className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Note Type</label>
            <Select value={selectedNoteType} onValueChange={handleNoteTypeChange}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select note type" />
              </SelectTrigger>
              <SelectContent>
                {NOTE_TYPES.map((type) => (
                  <SelectItem key={type.id} value={type.id}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button 
            onClick={generateNote} 
            disabled={isGenerating || !selectedNoteType}
            className="w-full mt-2"
          >
            {isGenerating ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              'Generate Note'
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
