
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useNoteMemory } from "@/hooks/useNoteMemory";
import { useAuth } from "@/contexts/AuthContext";
import { AILearningPanel } from "./note-editing/AILearningPanel";
import { NoteEditorField } from "./note-editing/NoteEditorField";
import { EditReasonField } from "./note-editing/EditReasonField";
import { FormActionButtons } from "./note-editing/FormActionButtons";

interface NoteEditingFormProps {
  noteId: string;
  originalContent: string;
  onSave: (editedContent: string) => Promise<void>;
  onCancel: () => void;
}

export function NoteEditingForm({ noteId, originalContent, onSave, onCancel }: NoteEditingFormProps) {
  const [editedContent, setEditedContent] = useState(originalContent);
  const [editReason, setEditReason] = useState("");
  const [useAiLearning, setUseAiLearning] = useState(true);
  const [isApplyingEnhancement, setIsApplyingEnhancement] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  const { toast } = useToast();
  const { user } = useAuth();
  const { recordNoteEdit, applyLearningToNote } = useNoteMemory();
  
  const handleSave = async () => {
    if (!user) {
      toast({
        variant: "destructive",
        title: "Authentication required",
        description: "You must be logged in to save edits"
      });
      return;
    }
    
    try {
      setIsSaving(true);
      
      // First save the edit via the parent component
      await onSave(editedContent);
      
      // Then record the edit for ML learning
      await recordNoteEdit(
        noteId,
        originalContent,
        editedContent,
        user.id,
        editReason
      );
      
      toast({
        title: "Edit saved",
        description: "Your changes were saved successfully"
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error saving edit",
        description: error.message || "An error occurred"
      });
    } finally {
      setIsSaving(false);
    }
  };
  
  const handleApplyLearning = async () => {
    if (!user) {
      toast({
        variant: "destructive",
        title: "Authentication required",
        description: "You must be logged in to use AI enhancements"
      });
      return;
    }
    
    try {
      setIsApplyingEnhancement(true);
      
      const { enhancedContent, appliedPatterns } = await applyLearningToNote(editedContent, user.id);
      
      if (appliedPatterns > 0) {
        setEditedContent(enhancedContent);
        toast({
          title: "Note enhanced",
          description: `Applied ${appliedPatterns} learned patterns to your note`
        });
      } else {
        toast({
          title: "No enhancements applied",
          description: "No applicable patterns were found for this note"
        });
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Enhancement error",
        description: error.message || "An error occurred"
      });
    } finally {
      setIsApplyingEnhancement(false);
    }
  };
  
  return (
    <div className="space-y-4">
      {useAiLearning && (
        <AILearningPanel 
          isApplyingEnhancement={isApplyingEnhancement}
          onApplyLearning={handleApplyLearning}
        />
      )}
      
      <NoteEditorField
        content={editedContent}
        onContentChange={setEditedContent}
        useAiLearning={useAiLearning}
        onAiLearningChange={setUseAiLearning}
      />
      
      <EditReasonField
        reason={editReason}
        onReasonChange={setEditReason}
      />
      
      <FormActionButtons
        onCancel={onCancel}
        onSave={handleSave}
        isSaving={isSaving}
      />
    </div>
  );
}
