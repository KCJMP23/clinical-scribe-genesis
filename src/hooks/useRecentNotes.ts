
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface RecentNote {
  id: string;
  title: string;
  type: string;
  created_at: string;
  patient_id: string;
  patient_name?: string;
}

export function useRecentNotes(limit = 5) {
  const [recentNotes, setRecentNotes] = useState<RecentNote[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchRecentNotes = async () => {
    setLoading(true);
    try {
      // Fetch the most recent notes
      const { data: notes, error } = await supabase
        .from('medical_notes')
        .select('id, title, type, created_at, patient_id')
        .order('created_at', { ascending: false })
        .limit(limit);
      
      if (error) {
        throw error;
      }

      // For each note, get the patient's name
      if (notes && notes.length > 0) {
        const notesWithPatients = await Promise.all(
          notes.map(async (note) => {
            const { data: patient } = await supabase
              .from('patients')
              .select('first_name, last_name')
              .eq('id', note.patient_id)
              .single();
            
            return {
              ...note,
              patient_name: patient ? `${patient.first_name} ${patient.last_name}` : 'Unknown Patient'
            };
          })
        );
        
        setRecentNotes(notesWithPatients);
      } else {
        setRecentNotes([]);
      }
    } catch (error) {
      console.error('Error fetching recent notes:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecentNotes();
    
    // Set up real-time subscription for new notes
    const channel = supabase
      .channel('medical_notes_changes')
      .on('postgres_changes', 
        { 
          event: '*', 
          schema: 'public', 
          table: 'medical_notes' 
        }, 
        () => {
          fetchRecentNotes();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [limit]);

  return {
    recentNotes,
    loading,
    refreshNotes: fetchRecentNotes
  };
}
