
import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { NoteTab } from "./NoteTab";
import { TabBar } from "./TabBar";
import { SubTabBar } from "./SubTabBar";
import { NoteTabContent } from "./NoteTabContent";
import { NoteList } from "./NoteList";
import { NoteContent } from "./NoteContent";

export type TabType = "all" | "soap" | "progress" | "consult" | "discharge" | "h&p";

interface TabularNoteViewerProps {
  patientId: string;
}

export function TabularNoteViewer({ patientId }: TabularNoteViewerProps) {
  const [activeTab, setActiveTab] = useState<TabType>("all");
  const [activeSubTab, setActiveSubTab] = useState<string>("notes");
  const [notes, setNotes] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true); // Renamed from loading to isLoading
  const [selectedNote, setSelectedNote] = useState<any | null>(null);
  const [openTabs, setOpenTabs] = useState<string[]>([]);
  const [noteData, setNoteData] = useState<Record<string, any>>({});
  const [editMode, setEditMode] = useState<Record<string, boolean>>({});
  const [editedContent, setEditedContent] = useState<string>("");
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const maxTabs = 5;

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

  const handleSubTabChange = (tab: string) => {
    setActiveSubTab(tab);
  };

  const handleNoteSelect = (note: any) => {
    setSelectedNote(note);
    setEditedContent(note.content);
  };

  const handleContentChange = (content: string) => {
    setEditedContent(content);
  };

  const handleToggleEdit = () => {
    setEditMode({
      ...editMode,
      [selectedNote?.id]: !editMode[selectedNote?.id]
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
          maxTabs={maxTabs}
          noteData={noteData}
          editMode={editMode}
          onTabActivate={handleTabActivate}
          onTabClose={handleTabClose}
        />
        
        <SubTabBar 
          activeSubTab={activeSubTab}
          onSelectSubTab={handleSubTabChange} 
        />
        
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          <NoteList 
            notes={notes}
            openTabs={openTabs}
            activeTab={activeTab}
            onNoteSelect={handleNoteSelect}
          />
          
          <div className="md:col-span-2">
            <NoteContent 
              note={selectedNote} 
              isEditing={editMode[selectedNote?.id] || false}
              editedContent={editedContent}
              isSaving={isSaving}
              onContentChange={handleContentChange}
              onToggleEdit={handleToggleEdit}
              onSave={handleSave}
              onExtractEntities={handleExtractEntities}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
