
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export function useJobLogs(jobId: string) {
  const [logs, setLogs] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      if (!jobId) return;

      try {
        setLoading(true);
        // This is a placeholder - actual implementation would depend on how logs are stored
        const { data, error } = await supabase
          .from("generation_jobs")
          .select("*")
          .eq("id", jobId)
          .single();

        if (error) throw error;

        // Simulate logs for now - in real implementation, fetch actual logs
        const simulatedLogs = [
          `Job ${jobId} started`,
          `Generating patient data using configuration settings`,
          `Created base patient records`,
          `Enhanced records with additional clinical data`,
          `Generated clinical notes for patients`,
          `Job completed successfully`
        ];
        
        setLogs(simulatedLogs);
      } catch (error) {
        console.error("Error fetching logs:", error);
        setLogs(["Error fetching logs"]);
      } finally {
        setLoading(false);
      }
    };

    fetchLogs();
  }, [jobId]);

  return { logs, loading };
}
