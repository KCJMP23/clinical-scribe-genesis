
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
export type SubTabType = "summary" | "latest"; // Remove "detail" if not in SubTabBar.tsx

interface TabularNoteViewerProps {
  patientId: string;
}

export function TabularNoteViewer({ patientId }: TabularNoteViewerProps) {
  const [activeTab, setActiveTab] = useState<TabType>("all");
  const [activeSubTab, setActiveSubTab] = useState<SubTabType>("latest");
  const [notes, setNotes] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true); // Renamed from loading to isLoading
  const [selectedNote, setSelectedNote] = useState<any | null>(null);
  const [openTabs, setOpenTabs] = useState<string[]>([]);
  const [noteData, setNoteData] = useState<Record<string, any>>({});
  const [editMode, setEditMode] = useState<Record<string, boolean>>({});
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

  const handleNoteSelect = (note: any) => {
    setSelectedNote(note);
  };

  const handleTabActivate = (noteId: string) => {
    // Implement tab activation logic
  };

  const handleTabClose = (noteId: string) => {
    // Implement tab closing logic
  };

  return (
    <Card className="border-none shadow-none">
      <CardHeader className="px-0 pt-0 pb-3">
        <CardTitle className="text-2xl font-bold">Medical Notes</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <TabBar 
          activeTab={activeTab as any}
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
          onSubTabChange={handleSubTabChange} 
        />
        
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          <NoteList 
            notes={notes}
            selectedNote={selectedNote}
            onNoteSelect={handleNoteSelect}
            activeTab={activeTab}
          />
          
          <div className="md:col-span-2">
            <NoteContent note={selectedNote} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
