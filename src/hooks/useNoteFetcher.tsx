
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { TabType } from "./useNoteViewer";

interface Note {
  id: string;
  patient_id: string;
  type: string;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
}

export function useNoteFetcher(patientId: string, activeTab: TabType) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [isLoading, setIsLoading] = useState(true);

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

  return {
    notes,
    isLoading,
    fetchPatientNotes
  };
}
