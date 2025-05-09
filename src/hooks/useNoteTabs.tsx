
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export type TabType = 'all' | 'soap' | 'progress' | 'consult' | 'discharge' | 'h&p';
export type SubTabType = 'notes' | 'medications' | 'conditions' | 'labs' | 'imaging';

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
  const [activeTab, setActiveTab] = useState<TabType>("all");
  const [activeSubTab, setActiveSubTab] = useState<SubTabType>("notes");
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [noteData, setNoteData] = useState<Record<string, any>>({});
  const [extractedEntities, setExtractedEntities] = useState<Record<string, any[]>>({});
  
  const { toast } = useToast();

  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
    setSelectedNote(null); // Reset selected note when changing tabs
  };

  const handleSubTabChange = (tab: SubTabType) => {
    setActiveSubTab(tab);
  };

  const handleNoteSelect = (note: Note) => {
    setSelectedNote(note);
  };

  const handleTabActivate = (noteId: string) => {
    // Find the note from the notes array
    const note = notes.find(note => note.id === noteId);
    if (note) {
      setSelectedNote(note);
    }
  };

  const handleTabClose = (noteId: string) => {
    setOpenTabs(openTabs.filter(id => id !== noteId));
    if (selectedNote?.id === noteId) {
      setSelectedNote(null);
    }
  };

  // Dummy function for entity extraction (to be implemented)
  const handleExtractEntities = () => {
    console.log("Extract entities for:", selectedNote?.id);
  };

  return {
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
    handleExtractEntities,
    setExtractedEntities
  };
}
