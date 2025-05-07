
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useNoteMemory } from "@/hooks/useNoteMemory";
import { Note } from "@/hooks/usePatientData";

interface PatientAIEnhancementProps {
  notes: Note[];
  patientId: string;
  refetchData: () => void;
}

export function usePatientAIEnhancement({ notes, patientId, refetchData }: PatientAIEnhancementProps) {
  const [isApplyingAI, setIsApplyingAI] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();
  const { applyLearningToNote } = useNoteMemory();

  const handleApplyAIToAllNotes = async () => {
    if (!user || notes.length === 0) return;
    
    try {
      setIsApplyingAI(true);
      
      let updatedCount = 0;
      let totalPatterns = 0;
      
      // Process each note
      for (const note of notes) {
        const { enhancedContent, appliedPatterns } = await applyLearningToNote(note.content, user.id);
        
        // Only update if patterns were applied
        if (appliedPatterns > 0) {
          // Update in database
          const { error } = await supabase
            .from("medical_notes")
            .update({
              content: enhancedContent,
              updated_at: new Date().toISOString(),
            })
            .eq("id", note.id);
            
          if (!error) {
            updatedCount++;
            totalPatterns += appliedPatterns;
          }
        }
      }
      
      // Update local state with fresh data
      if (updatedCount > 0) {
        refetchData();
        
        toast({
          title: "AI Enhancement Complete",
          description: `Applied ${totalPatterns} learned patterns to ${updatedCount} notes.`,
        });
      } else {
        toast({
          title: "No Enhancements Applied",
          description: "The system couldn't find any patterns to apply to your notes.",
        });
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Enhancement Failed",
        description: error.message || "An error occurred during AI enhancement",
      });
    } finally {
      setIsApplyingAI(false);
    }
  };

  return {
    isApplyingAI,
    handleApplyAIToAllNotes
  };
}
