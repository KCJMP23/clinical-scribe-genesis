
import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { NoteTab } from "./NoteTab";
import { TabBar } from "./TabBar";
import { SubTabBar } from "./SubTabBar";
import { NoteTabContent } from "./NoteTabContent";
import { NoteList } from "./NoteList";
import { NoteContent } from "./NoteContent";

export type TabType = "all" | "soap" | "progress" | "consult" | "discharge" | "h&p";
export type SubTabType = "summary" | "detail" | "latest";

interface TabularNoteViewerProps {
  patientId: string;
}

export function TabularNoteViewer({ patientId }: TabularNoteViewerProps) {
  const [activeTab, setActiveTab] = useState<TabType>("all");
  const [activeSubTab, setActiveSubTab] = useState<SubTabType>("latest");
  const [notes, setNotes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedNote, setSelectedNote] = useState<any | null>(null);

  useEffect(() => {
    if (patientId) {
      fetchPatientNotes();
    }
  }, [patientId, activeTab]);

  const fetchPatientNotes = async () => {
    try {
      setLoading(true);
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
      setLoading(false);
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

  return (
    <Card className="border-none shadow-none">
      <CardHeader className="px-0 pt-0 pb-3">
        <CardTitle className="text-2xl font-bold">Medical Notes</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <TabBar activeTab={activeTab} onTabChange={handleTabChange} />
        
        <SubTabBar 
          activeSubTab={activeSubTab} 
          onSubTabChange={handleSubTabChange} 
        />
        
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          <NoteList 
            notes={notes}
            loading={loading}
            selectedNote={selectedNote}
            onNoteSelect={handleNoteSelect}
            activeTab={activeTab}
          />
          
          <div className="md:col-span-2">
            <NoteContent note={selectedNote} loading={loading} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
