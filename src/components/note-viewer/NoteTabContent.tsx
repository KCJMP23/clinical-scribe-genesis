
import { useState } from "react";
import { NoteContent } from "./NoteContent";
import { SubTabBar, SubTabType } from "./SubTabBar";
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
  activeSubTab: SubTabType;
  extractedEntities?: any[];
  onContentChange: (content: string) => void;
  onToggleEdit: () => void;
  onSave: () => void;
  onTabChange: (tab: SubTabType) => void;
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
    <div className="bg-background/60 backdrop-blur-md">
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
            {activeSubTab === 'images' && "Images view is coming soon"}
            {activeSubTab === 'encounters' && "Encounters view is coming soon"}
            {activeSubTab === 'summary' && "Summary view is coming soon"}
            {activeSubTab === 'episodes' && "Episodes view is coming soon"}
            {activeSubTab === 'media' && "Media view is coming soon"}
            {activeSubTab === 'procedures' && "Procedures view is coming soon"}
            {activeSubTab === 'snapshot' && "Patient snapshot is coming soon"}
            {activeSubTab === 'imaging' && "Imaging view is coming soon"}
            {activeSubTab === 'allergies' && "Allergies view is coming soon"}
            {activeSubTab === 'consultations' && "Consultations view is coming soon"}
            {activeSubTab === 'vitals' && "Vitals view is coming soon"}
            {activeSubTab === 'genetics' && "Genetics view is coming soon"}
          </p>
        </div>
      )}
    </div>
  );
}
