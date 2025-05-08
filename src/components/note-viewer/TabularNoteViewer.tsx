
import { useEffect } from "react";
import { Card } from "@/components/ui/card";
import { TabBar } from "./TabBar";
import { NoteList } from "./NoteList";
import { NoteTabContent } from "./NoteTabContent";
import { useNoteTabs } from "@/hooks/useNoteTabs";
import { useNoteOperations } from "@/hooks/useNoteOperations";

interface TabularNoteViewerProps {
  patientId: string;
}

export function TabularNoteViewer({ patientId }: TabularNoteViewerProps) {
  // Maximum number of open tabs
  const MAX_TABS = 5;

  const {
    notes,
    loading,
    patientData,
    fetchNotes,
    fetchPatientInfo,
    saveNote,
    extractEntities
  } = useNoteOperations();

  const {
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
  } = useNoteTabs(notes, MAX_TABS);

  // Create a map of note data for quick access
  const noteDataMap = notes.reduce((acc, note) => {
    const patient = patientData[note.patient_id];
    const patientName = patient ? `${patient.first_name} ${patient.last_name}` : undefined;
    
    acc[note.id] = { 
      type: note.type, 
      title: note.title,
      patientName
    };
    return acc;
  }, {} as Record<string, { type: string; title: string; patientName?: string }>);

  // Load notes when patient ID changes
  useEffect(() => {
    fetchNotes(patientId);
    fetchPatientInfo(patientId);
  }, [patientId]);

  // Handle saving a note
  const handleSaveNote = async (noteId: string) => {
    setSavingState(noteId, true);
    const success = await saveNote(noteId, editedContent[noteId]);
    if (success) {
      toggleEditMode(noteId);
    }
    setSavingState(noteId, false);
  };

  // Handle extracting entities
  const handleExtractEntities = async (noteId: string) => {
    const note = notes.find(n => n.id === noteId);
    if (!note) return;
    
    const entities = await extractEntities(note.content);
    setNoteEntities(noteId, entities);
  };

  // Get the active note
  const activeNote = activeTab ? notes.find(n => n.id === activeTab) || null : null;

  return (
    <Card className="w-full border rounded-md shadow">
      {/* Tab Bar */}
      <TabBar 
        openTabs={openTabs}
        activeTab={activeTab}
        maxTabs={MAX_TABS}
        noteData={noteDataMap}
        editMode={editMode}
        onTabActivate={setActiveTab}
        onTabClose={handleCloseTab}
      />
      
      {/* Tab Content */}
      <div className="min-h-[300px]">
        {activeTab && activeNote ? (
          <NoteTabContent 
            note={activeNote}
            isEditing={editMode[activeTab]}
            editedContent={editedContent[activeTab] || ''}
            isSaving={saving[activeTab] || false}
            activeSubTab={activeSubTab}
            extractedEntities={extractedEntities[activeTab]}
            onContentChange={(content) => handleContentChange(activeTab, content)}
            onToggleEdit={() => toggleEditMode(activeTab)}
            onSave={() => handleSaveNote(activeTab)}
            onTabChange={setActiveSubTab}
            onExtractEntities={() => handleExtractEntities(activeTab)}
          />
        ) : (
          <div className="flex items-center justify-center h-[300px] p-8 text-center text-muted-foreground">
            <div>
              No note selected. Click on a note below to open it.
            </div>
          </div>
        )}
      </div>
      
      {/* Available Notes List */}
      <NoteList 
        notes={notes}
        openTabs={openTabs}
        activeTab={activeTab}
        onNoteSelect={handleOpenTab}
      />
    </Card>
  );
}
