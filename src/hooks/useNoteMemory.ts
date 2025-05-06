
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import DOMPurify from "isomorphic-dompurify";
import { Database } from "@/integrations/supabase/types";

interface NoteEdit {
  original_note_id: string;
  edited_content: string;
  user_id: string;
  edit_reason?: string;
  created_at: string;
}

interface LearningPattern {
  pattern_type: string;
  source_text: string;
  target_text: string;
  confidence: number;
  usage_count: number;
}

export function useNoteMemory() {
  const [isLearning, setIsLearning] = useState(false);
  const [isApplyingLearning, setIsApplyingLearning] = useState(false);
  const [learningPatterns, setLearningPatterns] = useState<LearningPattern[]>([]);
  const { toast } = useToast();
  
  /**
   * Store an edit made to a note, which will be used for learning
   */
  const recordNoteEdit = async (
    originalNoteId: string,
    originalContent: string,
    editedContent: string,
    userId: string,
    editReason?: string
  ) => {
    try {
      // Sanitize inputs
      const sanitizedEditedContent = DOMPurify.sanitize(editedContent);
      
      // Store the edit in the database using a custom query to handle tables not in the types
      const { error } = await supabase
        .from('note_edits')
        .insert({
          original_note_id: originalNoteId,
          original_content: originalContent,
          edited_content: sanitizedEditedContent,
          user_id: userId,
          edit_reason: editReason || null
        } as any);
      
      if (error) throw error;

      // Trigger learning process in the background
      learnFromEdit(originalNoteId, originalContent, sanitizedEditedContent);
      
      return true;
    } catch (error: any) {
      console.error("Error recording note edit:", error);
      toast({
        variant: "destructive",
        title: "Error saving edit",
        description: error.message
      });
      return false;
    }
  };
  
  /**
   * Learn patterns from the edit
   */
  const learnFromEdit = async (
    noteId: string,
    originalContent: string,
    editedContent: string
  ) => {
    try {
      setIsLearning(true);
      
      // Call the edge function that implements the learning algorithm
      const { data, error } = await supabase.functions.invoke("learn-from-note-edit", {
        body: {
          noteId,
          originalContent,
          editedContent
        }
      });
      
      if (error) throw error;

      // Update local state with the learned patterns
      if (data?.patterns) {
        setLearningPatterns(data.patterns);
      }
      
      toast({
        title: "Learning complete",
        description: `Learned ${data?.patternsCount || 0} patterns from your edits`
      });
      
      return data;
    } catch (error: any) {
      console.error("Error learning from edit:", error);
      toast({
        variant: "destructive",
        title: "Learning error",
        description: error.message
      });
      return null;
    } finally {
      setIsLearning(false);
    }
  };
  
  /**
   * Apply learned patterns to a new note
   */
  const applyLearningToNote = async (noteContent: string, userId: string) => {
    try {
      setIsApplyingLearning(true);
      
      // Call the edge function that applies learned patterns
      const { data, error } = await supabase.functions.invoke("apply-note-learning", {
        body: {
          noteContent,
          userId
        }
      });
      
      if (error) throw error;
      
      return {
        enhancedContent: data?.enhancedContent || noteContent,
        appliedPatterns: data?.appliedPatterns || 0
      };
    } catch (error: any) {
      console.error("Error applying learning to note:", error);
      toast({
        variant: "destructive",
        title: "Error enhancing note",
        description: error.message
      });
      return { enhancedContent: noteContent, appliedPatterns: 0 };
    } finally {
      setIsApplyingLearning(false);
    }
  };
  
  /**
   * Get learning statistics for the current user
   */
  const getLearningStats = async (userId: string) => {
    try {
      // Use a custom query for tables not in the types
      const { data, error } = await supabase
        .from('learning_patterns')
        .select("*")
        .eq("user_id", userId)
        .order("confidence", { ascending: false }) as any;
      
      if (error) throw error;
      
      return {
        totalPatterns: data?.length || 0,
        patterns: data || []
      };
    } catch (error: any) {
      console.error("Error fetching learning stats:", error);
      return {
        totalPatterns: 0,
        patterns: []
      };
    }
  };
  
  return {
    recordNoteEdit,
    learnFromEdit,
    applyLearningToNote,
    getLearningStats,
    isLearning,
    isApplyingLearning,
    learningPatterns
  };
}
