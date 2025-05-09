
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export type TabType = "all" | "soap" | "progress" | "consult" | "discharge" | "h&p";
export type SubTabType = "notes" | "medications" | "conditions" | "labs" | "imaging";

interface Note {
  id: string;
  patient_id: string;
  type: string;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
}

export function useNoteViewer(patientId: string) {
  const [activeTab, setActiveTab] = useState<TabType>("all");
  const [activeSubTab, setActiveSubTab] = useState<SubTabType>("notes");
  const [notes, setNotes] = useState<Note[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [openTabs, setOpenTabs] = useState<string[]>([]);
  const [noteData, setNoteData] = useState<Record<string, any>>({});
  const [editMode, setEditMode] = useState<Record<string, boolean>>({});
  const [editedContent, setEditedContent] = useState<string>("");
  const [isSaving, setIsSaving] = useState<boolean>(false);

  useEffect(() => {
    if (patientId) {
      fetchPatientNotes();
    }
  }, [patientId, activeTab]);

  const fetchPatientNotes = async () => {
    try {
      setIsLoading(true);
      let query = supabase
        .from("medical_notes")
        .select("*")
        .eq("patient_id", patientId)
        .order("created_at", { ascending: false });
      
      if (activeTab !== "all") {
        // Map the tab name to the appropriate note type filter
        const typeFilter = getTypeFilterFromTab(activeTab);
        query = query.eq("type", typeFilter);
      }

      const { data, error } = await query;
      if (error) throw error;
      
      setNotes(data || []);
      
      // Select the first note by default if available and if no note is currently selected
      if (data && data.length > 0 && !selectedNote) {
        setSelectedNote(data[0]);
        setEditedContent(data[0].content);
      }
    } catch (error) {
      console.error("Error fetching patient notes:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const getTypeFilterFromTab = (tab: TabType): string => {
    switch (tab) {
      case "soap": return "SOAP Note";
      case "progress": return "Progress Note";
      case "consult": return "Consultation Note";
      case "discharge": return "Discharge Summary";
      case "h&p": return "History and Physical";
      default: return "";
    }
  };

  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
    setSelectedNote(null); // Reset selected note when changing tabs
  };

  const handleSubTabChange = (tab: SubTabType) => {
    setActiveSubTab(tab);
  };

  const handleNoteSelect = (note: Note) => {
    setSelectedNote(note);
    setEditedContent(note.content);
  };

  const handleContentChange = (content: string) => {
    setEditedContent(content);
  };

  const handleToggleEdit = () => {
    setEditMode({
      ...editMode,
      [selectedNote?.id as string]: !editMode[selectedNote?.id as string]
    });
  };

  const handleSave = async () => {
    if (!selectedNote) return;
    
    setIsSaving(true);
    try {
      const { error } = await supabase
        .from("medical_notes")
        .update({ content: editedContent, updated_at: new Date().toISOString() })
        .eq("id", selectedNote.id);
      
      if (error) throw error;
      
      // Update local state
      setSelectedNote({
        ...selectedNote,
        content: editedContent,
        updated_at: new Date().toISOString()
      });
      
      setEditMode({
        ...editMode,
        [selectedNote.id]: false
      });
      
    } catch (error) {
      console.error("Error saving note:", error);
    } finally {
      setIsSaving(false);
    }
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
    handleToggleEdit,
    handleSave,
    handleTabActivate,
    handleTabClose,
    handleExtractEntities
  };
}
