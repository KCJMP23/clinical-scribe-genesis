
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { GenerationJob } from "@/components/history/GenerationHistoryItem";

export function useJobsData(user: any) {
  const [jobs, setJobs] = useState<GenerationJob[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      fetchGenerationJobs();
    }
  }, [user]);

  const fetchGenerationJobs = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from("generation_jobs")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;

      setJobs(data as GenerationJob[]);
    } catch (error: any) {
      console.error("Error fetching generation jobs:", error.message);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load generation history"
      });
    } finally {
      setLoading(false);
    }
  };

  return {
    jobs,
    loading,
    refreshJobs: fetchGenerationJobs
  };
}
