
import React from "react";
import { NoteTabContent } from "./NoteTabContent";
import { NoteList } from "./NoteList";
import { SubTabType } from "./SubTabBar";

interface Note {
  id: string;
  patient_id: string;
  type: string;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
}

interface NoteViewerGridProps {
  notes: Note[];
  openTabs: string[];
  activeTab: string | null;
  onNoteSelect: (note: Note) => void;
  selectedNote: Note | null;
  isEditing: boolean;
  editedContent: string;
  isSaving: boolean;
  activeSubTab: SubTabType;
  onContentChange: (content: string) => void;
  onToggleEdit: () => void;
  onSave: () => void;
  onTabChange: (tab: SubTabType) => void;
  onExtractEntities: () => void;
}

export function NoteViewerGrid({
  notes,
  openTabs,
  activeTab,
  onNoteSelect,
  selectedNote,
  isEditing,
  editedContent,
  isSaving,
  activeSubTab,
  onContentChange,
  onToggleEdit,
  onSave,
  onTabChange,
  onExtractEntities
}: NoteViewerGridProps) {
  return (
    <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
      <NoteList 
        notes={notes}
        openTabs={openTabs}
        activeTab={activeTab}
        onNoteSelect={onNoteSelect}
      />
      
      <div className="md:col-span-2">
        <NoteTabContent
          note={selectedNote}
          isEditing={isEditing}
          editedContent={editedContent}
          isSaving={isSaving}
          activeSubTab={activeSubTab}
          onContentChange={onContentChange}
          onToggleEdit={onToggleEdit}
          onSave={onSave}
          onTabChange={onTabChange}
          onExtractEntities={onExtractEntities}
        />
      </div>
    </div>
  );
}
