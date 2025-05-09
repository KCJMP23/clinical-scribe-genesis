
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

export type DataSource = "full" | "templates" | "ai";
export type SeedResults = {
  patientCount: number;
  patients: any[];
  enhancedData: any[];
} | null;

export type ProgressData = {
  progress: number;
  stage: string;
}

interface PatientGenerationOptions {
  patientCount: number;
  recordRichness: number;
  dataSource: DataSource;
  location?: string;
  useRealWorldStats?: boolean;
}

export function usePatientDataGeneration() {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SeedResults>(null);
  const [progressData, setProgressData] = useState<ProgressData | null>(null);
  const { toast } = useToast();

  // Setup subscription to track progress
  const subscribeToProgress = (jobId: string) => {
    const channel = supabase
      .channel(`job-${jobId}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'generation_jobs', filter: `id=eq.${jobId}` },
        (payload) => {
          const updatedJob = payload.new;
          setProgressData({
            progress: updatedJob.progress,
            stage: updatedJob.status === 'processing' ? 'Processing' : updatedJob.status
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const generatePatientData = async ({
    patientCount,
    recordRichness,
    dataSource,
    location = "Massachusetts",
    useRealWorldStats = true
  }: PatientGenerationOptions) => {
    if (patientCount < 1 || patientCount > 20) {
      toast({
        title: "Invalid patient count",
        description: "Please enter a number between 1 and 20",
        variant: "destructive"
      });
      return;
    }

    try {
      setLoading(true);
      setResults(null);
      setProgressData({
        progress: 0,
        stage: "Initializing..."
      });

      // First, generate the patients using the seed-database function
      setProgressData({
        progress: 5,
        stage: "Setting up generation job..."
      });

      const { data: jobData, error: jobError } = await supabase.functions.invoke("seed-database", {
        body: { 
          patientCount, 
          notesPerPatient: 1, // Start with just 1 note per patient
          dataSource,
          location,
          useRealWorldStats,
          trackProgress: true
        }
      });

      if (jobError) {
        throw new Error(`Error seeding database: ${jobError.message}`);
      }

      if (!jobData.success) {
        throw new Error(jobData.error || "Unknown error occurred");
      }

      const jobId = jobData.jobId;
      
      // Subscribe to progress updates if we have a job ID
      if (jobId) {
        subscribeToProgress(jobId);
      }

      setProgressData({
        progress: 30,
        stage: "Creating basic patient records..."
      });

      // Extract the patient IDs
      const patientIds = jobData.patients.map((patient: any) => patient.id);

      // Now enhance each patient record with specified richness
      setProgressData({
        progress: 50,
        stage: "Enhancing patient records with clinical data..."
      });

      const { data: enhanceData, error: enhanceError } = await supabase.functions.invoke("generate-comprehensive-records", {
        body: { 
          patientIds,
          recordRichness: recordRichness,
          dataSource,
          useRealWorldStats,
          location
        }
      });

      if (enhanceError) {
        throw new Error(`Error enhancing records: ${enhanceError.message}`);
      }

      setProgressData({
        progress: 95,
        stage: "Finalizing data generation..."
      });

      // Simulate a small delay for completing the process
      await new Promise(resolve => setTimeout(resolve, 500));

      const newResults = {
        patientCount: patientIds.length,
        patients: jobData.patients,
        enhancedData: enhanceData.results || []
      };
      
      setResults(newResults);
      setProgressData({
        progress: 100,
        stage: "Complete"
      });

      toast({
        title: "Database seeded successfully",
        description: `Created and enhanced ${patientIds.length} rich patient records`
      });

      return newResults;
    } catch (error: any) {
      console.error("Error in database seeding:", error);
      toast({
        variant: "destructive",
        title: "Seeding failed",
        description: error.message || "An unknown error occurred"
      });
      setProgressData({
        progress: 0,
        stage: "Failed"
      });
      return null;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    results,
    progressData,
    generatePatientData
  };
}
