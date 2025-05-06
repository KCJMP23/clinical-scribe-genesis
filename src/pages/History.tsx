
import React, { useEffect, useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Plus, Filter, FileText } from "lucide-react";
import { Link } from "react-router-dom";
import { GenerationHistoryItem, GenerationJob } from "@/components/history/GenerationHistoryItem";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";

const History = () => {
  const [generationJobs, setGenerationJobs] = useState<GenerationJob[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchGenerationJobs = async () => {
      if (!user) return;

      try {
        // Fetch the generation jobs for the current user
        const { data, error } = await supabase
          .from("generation_jobs")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false });

        if (error) throw error;
        
        // Map the data to ensure status is properly typed
        const typedData = data?.map(job => ({
          ...job,
          status: job.status as "running" | "completed" | "failed"
        })) || [];
        
        setGenerationJobs(typedData);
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

    fetchGenerationJobs();

    // Set up a real-time subscription for updates to generation jobs
    const channel = supabase
      .channel('generation_jobs_changes')
      .on('postgres_changes', 
        {
          event: '*',
          schema: 'public',
          table: 'generation_jobs',
          filter: `user_id=eq.${user?.id}`
        },
        (payload) => {
          console.log('Real-time update:', payload);
          
          if (payload.eventType === 'INSERT') {
            const newJob = {
              ...payload.new,
              status: payload.new.status as "running" | "completed" | "failed"
            };
            setGenerationJobs(prev => [newJob, ...prev]);
          }
          else if (payload.eventType === 'UPDATE') {
            const updatedJob = {
              ...payload.new,
              status: payload.new.status as "running" | "completed" | "failed"
            };
            setGenerationJobs(prev => 
              prev.map(job => job.id === updatedJob.id ? updatedJob : job)
            );
          }
          else if (payload.eventType === 'DELETE') {
            setGenerationJobs(prev => 
              prev.filter(job => job.id !== payload.old.id)
            );
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, toast]);

  const handleViewDetails = (jobId: string) => {
    navigate(`/job/${jobId}`);
  };

  return (
    <Layout>
      <div className="container py-4 px-4 md:py-8 max-w-screen-lg mx-auto">
        <div className="flex flex-col xs:flex-row xs:justify-between xs:items-center mb-6">
          <div className="mb-4 xs:mb-0">
            <h1 className="text-xl sm:text-2xl font-bold">Generation History</h1>
            <p className="text-muted-foreground text-sm mt-1">
              View and manage your data generation jobs
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Filter className="w-4 h-4 mr-2" /> Filter
            </Button>
            <Button asChild size="sm">
              <Link to="/generate">
                <Plus className="w-4 h-4 mr-2" /> New Generation
              </Link>
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="flex flex-col items-center gap-2">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
              <p className="text-sm text-muted-foreground">Loading generation history...</p>
            </div>
          </div>
        ) : generationJobs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="rounded-full bg-muted p-3 mb-4">
              <FileText className="h-6 w-6 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium mb-1">No generation history</h3>
            <p className="text-muted-foreground text-sm mb-4 max-w-md">
              You haven't generated any data yet. Create your first generation job to get started.
            </p>
            <Button asChild>
              <Link to="/generate">
                <Plus className="w-4 h-4 mr-2" /> New Generation
              </Link>
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {generationJobs.map((job) => (
              <GenerationHistoryItem
                key={job.id}
                job={job}
                onViewDetails={handleViewDetails}
              />
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default History;
