
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface Patient {
  id: string;
  first_name: string;
  last_name: string;
  date_of_birth: string;
  gender: string;
  mrn: string;
}

export interface Note {
  id: string;
  patient_id: string;
  type: string;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
}

export interface Medication {
  id: string;
  patient_id: string;
  name: string;
  dosage: string;
  frequency: string;
  start_date: string;
  end_date: string | null;
  active: boolean;
}

export interface Condition {
  id: string;
  patient_id: string;
  name: string;
  status: string;
  onset_date: string | null;
}

export interface Lab {
  id: string;
  patient_id: string;
  test_name: string;
  result: string;
  reference_range: string | null;
  test_date: string;
}

export interface Imaging {
  id: string;
  patient_id: string;
  type: string;
  description: string;
  image_url: string | null;
  performed_date: string;
}

export function usePatientData(patientId: string | undefined) {
  const [patient, setPatient] = useState<Patient | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [medications, setMedications] = useState<Medication[]>([]);
  const [conditions, setConditions] = useState<Condition[]>([]);
  const [labs, setLabs] = useState<Lab[]>([]);
  const [imaging, setImaging] = useState<Imaging[]>([]);
  const [loading, setLoading] = useState(true);
  
  const { toast } = useToast();

  useEffect(() => {
    if (patientId) {
      fetchPatientData(patientId);
    }
  }, [patientId]);

  const fetchPatientData = async (id: string) => {
    try {
      setLoading(true);
      
      // Fetch patient details
      const { data: patientData, error: patientError } = await supabase
        .from("patients")
        .select("*")
        .eq("id", id)
        .single();
        
      if (patientError) throw patientError;
      setPatient(patientData);
      
      // Fetch patient notes
      const { data: notesData, error: notesError } = await supabase
        .from("medical_notes")
        .select("*")
        .eq("patient_id", id)
        .order("created_at", { ascending: false });
        
      if (notesError) throw notesError;
      setNotes(notesData || []);
      
      // Fetch medications
      const { data: medsData, error: medsError } = await supabase
        .from("medications")
        .select("*")
        .eq("patient_id", id)
        .order("start_date", { ascending: false });
        
      if (medsError) throw medsError;
      setMedications(medsData || []);
      
      // Fetch conditions
      const { data: conditionsData, error: conditionsError } = await supabase
        .from("conditions")
        .select("*")
        .eq("patient_id", id);
        
      if (conditionsError) throw conditionsError;
      setConditions(conditionsData || []);
      
      // Fetch labs
      const { data: labsData, error: labsError } = await supabase
        .from("labs")
        .select("*")
        .eq("patient_id", id)
        .order("test_date", { ascending: false });
        
      if (labsError) throw labsError;
      setLabs(labsData || []);
      
      // Fetch imaging
      const { data: imagingData, error: imagingError } = await supabase
        .from("imaging")
        .select("*")
        .eq("patient_id", id)
        .order("performed_date", { ascending: false });
        
      if (imagingError) throw imagingError;
      setImaging(imagingData || []);
      
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error fetching patient data",
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveNote = async (noteId: string, content: string) => {
    try {
      const { error } = await supabase
        .from("medical_notes")
        .update({
          content: content,
          updated_at: new Date().toISOString(),
        })
        .eq("id", noteId);
        
      if (error) throw error;
      
      // Update local state
      setNotes(notes.map(note => 
        note.id === noteId 
          ? { ...note, content: content, updated_at: new Date().toISOString() }
          : note
      ));
      
      toast({
        title: "Note updated",
        description: "The medical note has been successfully updated.",
      });
      
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error updating note",
        description: error.message,
      });
    }
  };

  return {
    patient,
    notes,
    medications,
    conditions,
    labs,
    imaging,
    loading,
    handleSaveNote,
    fetchPatientData
  };
}
