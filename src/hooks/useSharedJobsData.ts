
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { GenerationJob } from "@/components/history/GenerationHistoryItem";

export function useSharedJobsData(user: any) {
  const [sharedJobs, setSharedJobs] = useState<GenerationJob[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      fetchSharedJobs();
    }
  }, [user]);

  const fetchSharedJobs = async () => {
    if (!user) return;
    
    try {
      // Query the shared_jobs table to get jobs shared with the current user
      const { data: sharedJobsData, error: sharedJobsError } = await supabase
        .from("shared_jobs")
        .select(`
          job_id,
          permissions as shared_permissions,
          generation_jobs!inner(
            *,
            profiles:user_id(
              id,
              username,
              full_name,
              avatar_url
            )
          )
        `)
        .eq("shared_with_id", user.id);

      if (sharedJobsError) throw sharedJobsError;

      // Transform the data to match GenerationJob structure
      if (sharedJobsData) {
        const transformedJobs: GenerationJob[] = sharedJobsData.map((item: any) => {
          const job = item.generation_jobs;
          return {
            ...job,
            shared_permissions: item.shared_permissions,
            profiles: job.profiles
          } as GenerationJob;
        });
        
        setSharedJobs(transformedJobs);
      }
    } catch (error: any) {
      console.error("Error fetching shared jobs:", error.message);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load shared jobs"
      });
      setSharedJobs([]);
    } finally {
      setLoading(false);
    }
  };

  return {
    sharedJobs,
    loading,
    refreshSharedJobs: fetchSharedJobs
  };
}
