
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface Note {
  id: string;
  patient_id: string;
  type: string;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
}

export function useNoteOperations() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [patientData, setPatientData] = useState<Record<string, any>>({});
  const { toast } = useToast();

  const fetchNotes = async (patientId: string) => {
    try {
      setLoading(true);
      
      const { data, error } = await supabase
        .from('medical_notes')
        .select('*')
        .eq('patient_id', patientId)
        .order('created_at', { ascending: false });
        
      if (error) throw error;
      
      setNotes(data || []);
    } catch (error: any) {
      console.error('Error fetching notes:', error);
      toast({
        variant: "destructive",
        title: "Error fetching notes",
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchPatientInfo = async (patientId: string) => {
    try {
      const { data, error } = await supabase
        .from('patients')
        .select('id, first_name, last_name')
        .eq('id', patientId)
        .single();
        
      if (error) throw error;
      
      if (data) {
        setPatientData(prev => ({
          ...prev,
          [data.id]: data
        }));
      }
    } catch (error: any) {
      console.error('Error fetching patient info:', error);
    }
  };

  const saveNote = async (noteId: string, content: string) => {
    try {
      const { error } = await supabase
        .from('medical_notes')
        .update({
          content: content,
          updated_at: new Date().toISOString()
        })
        .eq('id', noteId);
        
      if (error) throw error;
      
      // Update local state
      setNotes(notes.map(note => 
        note.id === noteId 
          ? { ...note, content: content, updated_at: new Date().toISOString() }
          : note
      ));
      
      toast({
        title: "Note updated",
        description: "The note has been successfully updated.",
      });

      return true;
    } catch (error: any) {
      console.error('Error updating note:', error);
      toast({
        variant: "destructive",
        title: "Error updating note",
        description: error.message,
      });
      return false;
    }
  };

  const extractEntities = async (noteContent: string) => {
    try {
      const { data, error } = await supabase.functions.invoke("extract-clinical-entities", {
        body: { text: noteContent },
      });
      
      if (error) throw error;
      
      return data.entities || [];
    } catch (error: any) {
      console.error("Error extracting clinical entities:", error);
      toast({
        variant: "destructive",
        title: "Extraction failed",
        description: error.message,
      });
      return [];
    }
  };

  return {
    notes,
    loading,
    patientData,
    fetchNotes,
    fetchPatientInfo,
    saveNote,
    extractEntities
  };
}
