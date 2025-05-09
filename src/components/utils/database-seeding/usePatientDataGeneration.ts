
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

export type DataSource = "full" | "templates" | "ai";
export type SeedResults = {
  patientCount: number;
  patients: any[];
  enhancedData: any[];
} | null;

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
  const { toast } = useToast();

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

      // First, generate the patients using the seed-database function
      const { data: seedData, error: seedError } = await supabase.functions.invoke("seed-database", {
        body: { 
          patientCount, 
          notesPerPatient: 1, // Start with just 1 note per patient
          dataSource,
          location,
          useRealWorldStats
        }
      });

      if (seedError) {
        throw new Error(`Error seeding database: ${seedError.message}`);
      }

      if (!seedData.success) {
        throw new Error(seedData.error || "Unknown error occurred");
      }

      // Extract the patient IDs
      const patientIds = seedData.patients.map((patient: any) => patient.id);

      // Now enhance each patient record with specified richness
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

      const newResults = {
        patientCount: patientIds.length,
        patients: seedData.patients,
        enhancedData: enhanceData.results || []
      };
      
      setResults(newResults);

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
      return null;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    results,
    generatePatientData
  };
}
