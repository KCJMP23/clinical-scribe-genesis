
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";

interface Note {
  id: string;
  patient_id: string;
  type: string;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
}

export function useNoteEditor() {
  const [editMode, setEditMode] = useState<Record<string, boolean>>({});
  const [editedContent, setEditedContent] = useState<string>("");
  const [isSaving, setIsSaving] = useState<boolean>(false);

  const handleContentChange = (content: string) => {
    setEditedContent(content);
  };

  const handleToggleEdit = (noteId: string) => {
    setEditMode({
      ...editMode,
      [noteId]: !editMode[noteId]
    });
  };

  const handleSave = async (note: Note | null) => {
    if (!note) return;
    
    setIsSaving(true);
    try {
      const { error } = await supabase
        .from("medical_notes")
        .update({ content: editedContent, updated_at: new Date().toISOString() })
        .eq("id", note.id);
      
      if (error) throw error;
      
      // Update edit mode state
      setEditMode({
        ...editMode,
        [note.id]: false
      });
      
    } catch (error) {
      console.error("Error saving note:", error);
    } finally {
      setIsSaving(false);
    }
  };

  return {
    editMode,
    editedContent,
    isSaving,
    handleContentChange,
    handleToggleEdit,
    handleSave,
    setEditedContent
  };
}
