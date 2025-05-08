
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

type SubTab = 'notes' | 'medications' | 'conditions' | 'labs' | 'imaging';

interface Note {
  id: string;
  patient_id: string;
  type: string;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
}

export function useNoteTabs(notes: Note[], maxTabs: number = 5) {
  const [openTabs, setOpenTabs] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<string | null>(null);
  const [activeSubTab, setActiveSubTab] = useState<SubTab>('notes');
  const [editMode, setEditMode] = useState<Record<string, boolean>>({});
  const [editedContent, setEditedContent] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<Record<string, boolean>>({});
  const [extractedEntities, setExtractedEntities] = useState<Record<string, any[]>>({});
  
  const { toast } = useToast();

  // Handle opening a tab for a note
  const handleOpenTab = (noteId: string) => {
    // If tab is already open, just make it active
    if (openTabs.includes(noteId)) {
      setActiveTab(noteId);
      return;
    }
    
    // Check if we've reached maximum tabs
    if (openTabs.length >= maxTabs) {
      toast({
        title: "Maximum tabs reached",
        description: `Please close one or more tabs before opening a new one (maximum ${maxTabs} tabs).`,
        duration: 3000,
      });
      return;
    }
    
    // Find the note
    const note = notes.find(n => n.id === noteId);
    if (note) {
      // Add to open tabs
      setOpenTabs([...openTabs, noteId]);
      
      // Set as active tab
      setActiveTab(noteId);
      
      // Initialize edit state
      setEditMode(prev => ({ ...prev, [noteId]: false }));
      setEditedContent(prev => ({ ...prev, [noteId]: note.content }));

      // Reset to notes subtab when opening a new tab
      setActiveSubTab('notes');
    }
  };

  // Handle closing a tab
  const handleCloseTab = (noteId: string) => {
    // Remove from open tabs
    const newOpenTabs = openTabs.filter(id => id !== noteId);
    setOpenTabs(newOpenTabs);
    
    // If we closed the active tab, set the first tab as active (if any)
    if (activeTab === noteId) {
      setActiveTab(newOpenTabs.length > 0 ? newOpenTabs[0] : null);
    }
    
    // Clean up edit state
    const newEditMode = { ...editMode };
    delete newEditMode[noteId];
    setEditMode(newEditMode);
    
    const newEditedContent = { ...editedContent };
    delete newEditedContent[noteId];
    setEditedContent(newEditedContent);
    
    // Clean up entities
    const newExtractedEntities = { ...extractedEntities };
    delete newExtractedEntities[noteId];
    setExtractedEntities(newExtractedEntities);
  };

  // Toggle edit mode for a note
  const toggleEditMode = (noteId: string) => {
    if (editMode[noteId]) {
      // Cancel edit - revert to original content
      const note = notes.find(n => n.id === noteId);
      if (note) {
        setEditedContent(prev => ({ ...prev, [noteId]: note.content }));
      }
    }
    
    setEditMode(prev => ({ ...prev, [noteId]: !prev[noteId] }));
    
    // Clear extracted entities when entering edit mode
    if (!editMode[noteId]) {
      const newExtractedEntities = { ...extractedEntities };
      delete newExtractedEntities[noteId];
      setExtractedEntities(newExtractedEntities);
    }
  };

  // Handle content changes in edit mode
  const handleContentChange = (noteId: string, content: string) => {
    setEditedContent(prev => ({ ...prev, [noteId]: content }));
  };

  // Set a note as being in saving state
  const setSavingState = (noteId: string, isSaving: boolean) => {
    setSaving(prev => ({ ...prev, [noteId]: isSaving }));
  };

  // Update extracted entities for a note
  const setNoteEntities = (noteId: string, entities: any[]) => {
    setExtractedEntities(prev => ({ ...prev, [noteId]: entities }));
  };

  return {
    openTabs,
    activeTab,
    activeSubTab,
    editMode,
    editedContent,
    saving,
    extractedEntities,
    setActiveTab,
    setActiveSubTab,
    handleOpenTab,
    handleCloseTab,
    toggleEditMode,
    handleContentChange,
    setSavingState,
    setNoteEntities
  };
}
