
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TabBar } from "./TabBar";
import { NoteTabContent } from "./NoteTabContent";
import { NoteList } from "./NoteList";
import { useNoteViewer } from "@/hooks/useNoteViewer";

interface TabularNoteViewerProps {
  patientId: string;
}

export function TabularNoteViewer({ patientId }: TabularNoteViewerProps) {
  const {
    activeTab,
    activeSubTab,
    notes,
    selectedNote,
    openTabs,
    noteData,
    editMode,
    editedContent,
    isSaving,
    handleTabChange,
    handleSubTabChange,
    handleNoteSelect,
    handleContentChange,
    handleToggleEdit,
    handleSave,
    handleTabActivate,
    handleTabClose,
    handleExtractEntities
  } = useNoteViewer(patientId);

  return (
    <Card className="border-none shadow-none">
      <CardHeader className="px-0 pt-0 pb-3">
        <CardTitle className="text-2xl font-bold">Medical Notes</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <TabBar 
          activeTab={activeTab}
          onTabChange={handleTabChange}
          openTabs={openTabs}
          maxTabs={5}
          noteData={noteData}
          editMode={editMode}
          onTabActivate={handleTabActivate}
          onTabClose={handleTabClose}
        />
        
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          <NoteList 
            notes={notes}
            openTabs={openTabs}
            activeTab={selectedNote?.id || null}
            onNoteSelect={handleNoteSelect}
          />
          
          <div className="md:col-span-2">
            <NoteTabContent
              note={selectedNote}
              isEditing={editMode[selectedNote?.id || ''] || false}
              editedContent={editedContent}
              isSaving={isSaving}
              activeSubTab={activeSubTab}
              onContentChange={handleContentChange}
              onToggleEdit={handleToggleEdit}
              onSave={handleSave}
              onTabChange={handleSubTabChange}
              onExtractEntities={handleExtractEntities}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Re-export the TabType for use in other components
export type { TabType } from "@/hooks/useNoteViewer";
