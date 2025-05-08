
import { useState } from "react";
import { NoteContent } from "./NoteContent";
import { SubTabBar } from "./SubTabBar";
import { useNoteOperations } from "@/hooks/useNoteOperations";

interface Note {
  id: string;
  patient_id: string;
  type: string;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
}

interface NoteTabContentProps {
  note: Note;
  isEditing: boolean;
  editedContent: string;
  isSaving: boolean;
  activeSubTab: 'notes' | 'medications' | 'conditions' | 'labs' | 'imaging';
  extractedEntities?: any[];
  onContentChange: (content: string) => void;
  onToggleEdit: () => void;
  onSave: () => void;
  onTabChange: (tab: 'notes' | 'medications' | 'conditions' | 'labs' | 'imaging') => void;
  onExtractEntities: () => void;
}

export function NoteTabContent({ 
  note,
  isEditing,
  editedContent,
  isSaving,
  activeSubTab,
  extractedEntities,
  onContentChange,
  onToggleEdit,
  onSave,
  onTabChange,
  onExtractEntities
}: NoteTabContentProps) {
  // Only show note content if the 'notes' subtab is active
  const showNoteContent = activeSubTab === 'notes';

  return (
    <>
      <SubTabBar 
        activeSubTab={activeSubTab}
        onSelectSubTab={onTabChange}
      />
      
      {showNoteContent ? (
        <NoteContent 
          note={note}
          isEditing={isEditing}
          editedContent={editedContent}
          isSaving={isSaving}
          extractedEntities={extractedEntities}
          onContentChange={onContentChange}
          onToggleEdit={onToggleEdit}
          onSave={onSave}
          onExtractEntities={onExtractEntities}
        />
      ) : (
        <div className="p-4 text-center">
          <p className="text-muted-foreground">
            {activeSubTab === 'medications' && "Medications view is coming soon"}
            {activeSubTab === 'conditions' && "Conditions view is coming soon"}
            {activeSubTab === 'labs' && "Labs view is coming soon"}
            {activeSubTab === 'imaging' && "Imaging view is coming soon"}
          </p>
        </div>
      )}
    </>
  );
}
