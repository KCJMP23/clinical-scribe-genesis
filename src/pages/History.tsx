
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { GenerationHistoryItem, GenerationJob } from "@/components/history/GenerationHistoryItem";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search, FilterX } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";

const History = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [jobs, setJobs] = useState<GenerationJob[]>([]);
  const [filteredJobs, setFilteredJobs] = useState<GenerationJob[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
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
        setFilteredJobs(data as GenerationJob[]);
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
    if (user) {
      const channel = supabase
        .channel('generation-jobs-updates')
        .on('postgres_changes', 
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'generation_jobs',
            filter: `user_id=eq.${user.id}`
          },
          (payload) => {
            console.log('Job update:', payload);
            setJobs(prev => prev.map(job => job.id === payload.new.id ? payload.new as GenerationJob : job));
            setFilteredJobs(prev => prev.map(job => job.id === payload.new.id ? payload.new as GenerationJob : job));
          }
        )
        .on('postgres_changes', 
          {
            event: 'INSERT',
            schema: 'public',
            table: 'generation_jobs',
            filter: `user_id=eq.${user.id}`
          },
          (payload) => {
            console.log('New job:', payload);
            const newJob = payload.new as GenerationJob;
            setJobs(prev => [newJob, ...prev]);
            setFilteredJobs(prev => [newJob, ...prev]);
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [user, toast]);

  // Filter jobs when search term changes
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredJobs(jobs);
    } else {
      const lowercaseSearchTerm = searchTerm.toLowerCase();
      setFilteredJobs(
        jobs.filter(job => 
          job.title.toLowerCase().includes(lowercaseSearchTerm) || 
          job.description?.toLowerCase().includes(lowercaseSearchTerm)
        )
      );
    }
  }, [searchTerm, jobs]);

  const handleViewDetails = (jobId: string) => {
    navigate(`/job/${jobId}`);
  };

  const handleClearSearch = () => {
    setSearchTerm("");
  };

  return (
    <Layout>
      <div className="container py-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-0">
          <div>
            <h1 className="text-2xl font-bold">Generation History</h1>
            <p className="text-muted-foreground">View and manage your previous generation jobs</p>
          </div>
          <Button onClick={() => navigate('/generate')}>
            <Plus className="mr-2 h-4 w-4" />
            New Generation
          </Button>
        </div>

        <Card>
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-0">
              <div>
                <CardTitle>Recent Jobs</CardTitle>
                <CardDescription>Your recent patient data generation jobs</CardDescription>
              </div>
              <div className="relative w-full md:w-80">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by title or description..."
                  className="pl-8"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                {searchTerm && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute right-1 top-1.5 h-6 w-6"
                    onClick={handleClearSearch}
                  >
                    <FilterX className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {loading ? (
                <div className="text-center py-12">
                  <div className="h-12 w-12 rounded-full border-4 border-primary border-t-transparent animate-spin mx-auto mb-4"></div>
                  <p className="text-sm text-muted-foreground">Loading generation history...</p>
                </div>
              ) : filteredJobs.length === 0 ? (
                <div className="text-center py-12">
                  <div className="rounded-full p-3 bg-muted inline-block mb-4">
                    <Search className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-medium">No generation jobs found</h3>
                  <p className="text-muted-foreground mt-2 mb-4">
                    {searchTerm 
                      ? "No jobs match your search criteria. Try adjusting your search terms."
                      : "You haven't generated any patients yet. Get started by creating a new generation job."}
                  </p>
                  {searchTerm ? (
                    <Button variant="outline" onClick={handleClearSearch}>
                      Clear Search
                    </Button>
                  ) : (
                    <Button onClick={() => navigate('/generate')}>
                      Generate Patients
                    </Button>
                  )}
                </div>
              ) : (
                filteredJobs.map(job => (
                  <GenerationHistoryItem 
                    key={job.id} 
                    job={job} 
                    onViewDetails={handleViewDetails}
                  />
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default History;
