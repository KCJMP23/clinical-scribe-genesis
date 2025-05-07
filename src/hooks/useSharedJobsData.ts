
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
      setLoading(true);
      
      // First get all jobs shared with me
      const { data: sharedJobsData, error: sharedError } = await supabase
        .from("shared_jobs")
        .select("job_id, permissions")
        .eq("shared_with_id", user.id);
        
      if (sharedError) throw sharedError;
      
      if (sharedJobsData.length === 0) {
        setSharedJobs([]);
        setLoading(false);
        return;
      }
      
      // Then fetch the actual job details
      const jobIds = sharedJobsData.map(shared => shared.job_id);
      
      const { data: jobsData, error: jobsError } = await supabase
        .from("generation_jobs")
        .select(`
          *,
          profiles:user_id (
            id,
            username,
            full_name,
            avatar_url
          )
        `)
        .in("id", jobIds)
        .order("created_at", { ascending: false });
        
      if (jobsError) throw jobsError;
      
      // Merge the permissions data with the job data
      const enhancedJobs = jobsData.map(job => {
        const sharedInfo = sharedJobsData.find(shared => shared.job_id === job.id);
        return {
          ...job,
          shared_permissions: sharedInfo?.permissions
        };
      });
      
      setSharedJobs(enhancedJobs as GenerationJob[]);
    } catch (error: any) {
      console.error("Error fetching shared jobs:", error.message);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load shared jobs"
      });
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
