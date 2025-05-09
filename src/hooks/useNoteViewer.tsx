
import { useState, useEffect } from "react";
import { useNoteFetcher } from "./useNoteFetcher";
import { useNoteTabs, TabType, SubTabType } from "./useNoteTabs";
import { useNoteEditor } from "./useNoteEditor";

export type { TabType, SubTabType } from "./useNoteTabs";

export function useNoteViewer(patientId: string) {
  const [activeTabType, setActiveTabType] = useState<TabType>("all");
  
  // Combine the smaller hooks
  const { notes, isLoading, fetchPatientNotes } = useNoteFetcher(patientId, activeTabType);

  const {
    activeTab,
    activeSubTab,
    selectedNote,
    openTabs,
    noteData,
    extractedEntities,
    setActiveTab,
    setActiveSubTab,
    handleTabChange,
    handleSubTabChange,
    handleNoteSelect,
    handleTabActivate,
    handleTabClose,
    handleExtractEntities
  } = useNoteTabs(notes);

  const {
    editMode,
    editedContent,
    isSaving,
    handleContentChange,
    handleToggleEdit,
    handleSave,
    setEditedContent
  } = useNoteEditor();

  // Synchronize the active tab type
  useEffect(() => {
    setActiveTabType(activeTab);
  }, [activeTab]);

  // Set edited content when selecting a note
  useEffect(() => {
    if (selectedNote) {
      setEditedContent(selectedNote.content);
    }
  }, [selectedNote]);

  // Combined functionality
  const handleToggleEditWrapper = () => {
    if (selectedNote) {
      handleToggleEdit(selectedNote.id);
    }
  };

  const handleSaveWrapper = async () => {
    await handleSave(selectedNote);
  };

  return {
    activeTab,
    activeSubTab,
    notes,
    isLoading,
    selectedNote,
    openTabs,
    noteData,
    editMode,
    editedContent,
    isSaving,
    setActiveTab,
    setActiveSubTab,
    handleTabChange,
    handleSubTabChange,
    handleNoteSelect,
    handleContentChange,
    handleToggleEdit: handleToggleEditWrapper,
    handleSave: handleSaveWrapper,
    handleTabActivate,
    handleTabClose,
    handleExtractEntities
  };
}
