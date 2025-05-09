
import { AlertTriangle } from "lucide-react";
import { NoteTab } from "./NoteTab";
import { TabType } from "@/hooks/useNoteViewer";

export interface TabBarProps {
  openTabs: string[];
  activeTab: string | null;
  maxTabs: number;
  noteData: Record<string, { 
    title: string; 
    type: string;
    patientName?: string;
  }>;
  editMode: Record<string, boolean>;
  onTabActivate: (noteId: string) => void;
  onTabClose: (noteId: string) => void;
  // Add the specific type for onTabChange
  onTabChange?: (tab: TabType) => void;
}

export function TabBar({
  openTabs,
  activeTab,
  maxTabs,
  noteData,
  editMode,
  onTabActivate,
  onTabClose,
  onTabChange
}: TabBarProps) {
  return (
    <div className="bg-muted/30 border-b px-1">
      <div className="flex items-center overflow-x-auto gap-1 py-1">
        {openTabs.map(noteId => {
          const isActive = activeTab === noteId;
          const note = noteData[noteId];
          const isEdited = editMode[noteId];
          
          return (
            <NoteTab
              key={noteId}
              noteId={noteId}
              title={note?.type || 'Note'}
              patientName={note?.patientName}
              isActive={isActive}
              isEdited={isEdited}
              onActivate={onTabActivate}
              onClose={onTabClose}
            />
          );
        })}
        
        {openTabs.length < maxTabs && (
          <div className="px-2 text-xs text-muted-foreground flex items-center">
            {openTabs.length === 0 ? 'Click a note below to open it' : `${maxTabs - openTabs.length} more tab(s) available`}
          </div>
        )}
        
        {openTabs.length >= maxTabs && (
          <div className="px-2 text-xs text-amber-500 flex items-center">
            <AlertTriangle className="h-3 w-3 mr-1" />
            Max tabs reached
          </div>
        )}
      </div>
    </div>
  );
}
