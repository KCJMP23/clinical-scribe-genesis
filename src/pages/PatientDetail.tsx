import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useNoteMemory } from "@/hooks/useNoteMemory";

// Component imports
import { PatientHeader } from "@/components/patient/PatientHeader";
import { ViewModeSelector } from "@/components/patient/ViewModeSelector";
import { TraditionalView } from "@/components/patient/TraditionalView";
import { DataViews } from "@/components/patient/DataViews";

interface Patient {
  id: string;
  first_name: string;
  last_name: string;
  date_of_birth: string;
  gender: string;
  mrn: string;
}

interface Note {
  id: string;
  patient_id: string;
  type: string;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
}

interface Medication {
  id: string;
  patient_id: string;
  name: string;
  dosage: string;
  frequency: string;
  start_date: string;
  end_date: string | null;
  active: boolean;
}

interface Condition {
  id: string;
  patient_id: string;
  name: string;
  status: string;
  onset_date: string | null;
}

interface Lab {
  id: string;
  patient_id: string;
  test_name: string;
  result: string;
  reference_range: string | null;
  test_date: string;
}

interface Imaging {
  id: string;
  patient_id: string;
  type: string;
  description: string;
  image_url: string | null;
  performed_date: string;
}

const PatientDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [medications, setMedications] = useState<Medication[]>([]);
  const [conditions, setConditions] = useState<Condition[]>([]);
  const [labs, setLabs] = useState<Lab[]>([]);
  const [imaging, setImaging] = useState<Imaging[]>([]);
  const [loading, setLoading] = useState(true);
  const [isNoteDialogOpen, setIsNoteDialogOpen] = useState(false);
  const [isApplyingAI, setIsApplyingAI] = useState(false);
  const [viewMode, setViewMode] = useState<'traditional' | 'tabular' | 'fhir' | 'bigquery' | 'template'>('traditional');
  
  const { toast } = useToast();
  const { user } = useAuth();
  const { applyLearningToNote } = useNoteMemory();

  useEffect(() => {
    if (id) {
      fetchPatientData(id);
    }
  }, [id]);

  const fetchPatientData = async (patientId: string) => {
    try {
      setLoading(true);
      
      // Fetch patient details
      const { data: patientData, error: patientError } = await supabase
        .from("patients")
        .select("*")
        .eq("id", patientId)
        .single();
        
      if (patientError) throw patientError;
      setPatient(patientData);
      
      // Fetch patient notes
      const { data: notesData, error: notesError } = await supabase
        .from("medical_notes")
        .select("*")
        .eq("patient_id", patientId)
        .order("created_at", { ascending: false });
        
      if (notesError) throw notesError;
      setNotes(notesData || []);
      
      // Fetch medications
      const { data: medsData, error: medsError } = await supabase
        .from("medications")
        .select("*")
        .eq("patient_id", patientId)
        .order("start_date", { ascending: false });
        
      if (medsError) throw medsError;
      setMedications(medsData || []);
      
      // Fetch conditions
      const { data: conditionsData, error: conditionsError } = await supabase
        .from("conditions")
        .select("*")
        .eq("patient_id", patientId);
        
      if (conditionsError) throw conditionsError;
      setConditions(conditionsData || []);
      
      // Fetch labs
      const { data: labsData, error: labsError } = await supabase
        .from("labs")
        .select("*")
        .eq("patient_id", patientId)
        .order("test_date", { ascending: false });
        
      if (labsError) throw labsError;
      setLabs(labsData || []);
      
      // Fetch imaging
      const { data: imagingData, error: imagingError } = await supabase
        .from("imaging")
        .select("*")
        .eq("patient_id", patientId)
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

  const handleNoteGenerated = () => {
    if (id) {
      fetchPatientData(id); // Refresh notes after a new one is generated
      setIsNoteDialogOpen(false); // Close dialog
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

  const handleApplyAIToAllNotes = async () => {
    if (!user || notes.length === 0) return;
    
    try {
      setIsApplyingAI(true);
      
      let updatedCount = 0;
      let totalPatterns = 0;
      
      // Process each note
      for (const note of notes) {
        const { enhancedContent, appliedPatterns } = await applyLearningToNote(note.content, user.id);
        
        // Only update if patterns were applied
        if (appliedPatterns > 0) {
          // Update in database
          const { error } = await supabase
            .from("medical_notes")
            .update({
              content: enhancedContent,
              updated_at: new Date().toISOString(),
            })
            .eq("id", note.id);
            
          if (!error) {
            updatedCount++;
            totalPatterns += appliedPatterns;
          }
        }
      }
      
      // Update local state with fresh data
      if (updatedCount > 0) {
        fetchPatientData(id!);
        
        toast({
          title: "AI Enhancement Complete",
          description: `Applied ${totalPatterns} learned patterns to ${updatedCount} notes.`,
        });
      } else {
        toast({
          title: "No Enhancements Applied",
          description: "The system couldn't find any patterns to apply to your notes.",
        });
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Enhancement Failed",
        description: error.message || "An error occurred during AI enhancement",
      });
    } finally {
      setIsApplyingAI(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="container py-8 flex justify-center items-center">
          <div className="text-center">
            <div className="text-lg font-medium">Loading patient data...</div>
          </div>
        </div>
      </Layout>
    );
  }

  if (!patient) {
    return (
      <Layout>
        <div className="container py-8 flex justify-center items-center">
          <div className="text-center">
            <h2 className="text-xl font-bold">Patient Not Found</h2>
            <p className="text-muted-foreground mt-2">The patient record you're looking for doesn't exist or you don't have permission to view it.</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container py-4 px-0 md:py-6 max-w-screen-xl mx-auto">
        {/* Patient header */}
        <PatientHeader 
          patient={patient}
          isNoteDialogOpen={isNoteDialogOpen}
          setIsNoteDialogOpen={setIsNoteDialogOpen}
          onNoteGenerated={handleNoteGenerated}
        />
        
        {/* View mode selection */}
        <ViewModeSelector viewMode={viewMode} setViewMode={setViewMode} />
        
        {/* Content based on view mode */}
        {viewMode === 'traditional' ? (
          <TraditionalView
            patientId={id!}
            notes={notes}
            medications={medications}
            conditions={conditions}
            labs={labs}
            imaging={imaging}
            onSaveNote={handleSaveNote}
            isNoteDialogOpen={isNoteDialogOpen}
            setIsNoteDialogOpen={setIsNoteDialogOpen}
            onNoteGenerated={handleNoteGenerated}
            isApplyingAI={isApplyingAI}
            onApplyAI={handleApplyAIToAllNotes}
          />
        ) : (
          <DataViews viewMode={viewMode} patientId={id!} />
        )}
      </div>
    </Layout>
  );
};

export default PatientDetail;
