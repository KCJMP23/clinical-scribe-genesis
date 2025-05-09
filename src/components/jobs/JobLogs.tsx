
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { LoadingState } from "@/components/ui/loading-state";

interface JobLogsProps {
  jobId: string;
}

export function JobLogs({ jobId }: JobLogsProps) {
  const [logs, setLogs] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      if (!jobId) return;

      try {
        setLoading(true);
        // This is a placeholder - actual implementation would depend on how logs are stored
        // For example, you might have a logs table or array in generation_jobs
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

  if (loading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <LoadingState text="Loading logs..." />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="pt-6">
        {logs.length > 0 ? (
          <div className="bg-black/90 text-green-400 font-mono text-sm p-4 rounded-md h-[300px] overflow-y-auto">
            {logs.map((log, index) => (
              <div key={index} className="pb-1">
                <span className="text-gray-400">[{new Date().toISOString()}]</span> {log}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground">No logs available for this job.</p>
        )}
      </CardContent>
    </Card>
  );
}
