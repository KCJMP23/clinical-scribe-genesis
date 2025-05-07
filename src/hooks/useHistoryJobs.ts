
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { GenerationJob } from "@/components/history/GenerationHistoryItem";
import { AdvancedFilter } from "@/types/collaboration";

export function useHistoryJobs(user: any) {
  const [jobs, setJobs] = useState<GenerationJob[]>([]);
  const [sharedJobs, setSharedJobs] = useState<GenerationJob[]>([]);
  const [filteredJobs, setFilteredJobs] = useState<GenerationJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingShared, setLoadingShared] = useState(true);
  const [activeTab, setActiveTab] = useState<string>("my-jobs");
  const [savedFilters, setSavedFilters] = useState<AdvancedFilter[]>([]);
  const [activeFilters, setActiveFilters] = useState<Record<string, any>>({});
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      fetchGenerationJobs();
      fetchSharedJobs();
      fetchSavedFilters();
    }
  }, [user]);

  // Apply search and advanced filters to jobs
  useEffect(() => {
    let filtered = activeTab === "my-jobs" ? jobs : sharedJobs;
    
    // Apply text search
    if (searchTerm.trim()) {
      const lowercaseSearchTerm = searchTerm.toLowerCase();
      filtered = filtered.filter(job => 
        job.title.toLowerCase().includes(lowercaseSearchTerm) || 
        job.description?.toLowerCase().includes(lowercaseSearchTerm)
      );
    }
    
    // Apply advanced filters
    if (Object.keys(activeFilters).length > 0) {
      if (activeFilters.status?.length) {
        filtered = filtered.filter(job => activeFilters.status.includes(job.status));
      }
      
      if (activeFilters.dateRange) {
        const [fromDate, toDate] = activeFilters.dateRange;
        
        if (fromDate) {
          const fromDateTime = new Date(fromDate).getTime();
          filtered = filtered.filter(job => 
            new Date(job.created_at).getTime() >= fromDateTime
          );
        }
        
        if (toDate) {
          const toDateTime = new Date(toDate).getTime() + (24 * 60 * 60 * 1000 - 1); // End of day
          filtered = filtered.filter(job => 
            new Date(job.created_at).getTime() <= toDateTime
          );
        }
      }
    }
    
    setFilteredJobs(filtered);
  }, [searchTerm, activeFilters, jobs, sharedJobs, activeTab]);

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
      if (activeTab === "my-jobs") {
        setFilteredJobs(data as GenerationJob[]);
      }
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
  
  const fetchSharedJobs = async () => {
    if (!user) return;
    
    try {
      setLoadingShared(true);
      
      // First get all jobs shared with me
      const { data: sharedJobsData, error: sharedError } = await supabase
        .from("shared_jobs")
        .select("job_id, permissions")
        .eq("shared_with_id", user.id);
        
      if (sharedError) throw sharedError;
      
      if (sharedJobsData.length === 0) {
        setSharedJobs([]);
        setLoadingShared(false);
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
      if (activeTab === "shared-jobs") {
        setFilteredJobs(enhancedJobs as GenerationJob[]);
      }
    } catch (error: any) {
      console.error("Error fetching shared jobs:", error.message);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load shared jobs"
      });
    } finally {
      setLoadingShared(false);
    }
  };
  
  const fetchSavedFilters = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from("saved_filters")
        .select("*")
        .eq("user_id", user.id)
        .eq("filter_type", "job")
        .order("created_at", { ascending: false });
        
      if (error) throw error;
      
      setSavedFilters(data.map(filter => ({
        id: filter.id,
        name: filter.name,
        jobFilter: filter.filter_config?.jobFilter || undefined,
      })));
    } catch (error) {
      console.error("Error fetching saved filters:", error);
    }
  };

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    
    if (value === "my-jobs") {
      setFilteredJobs(jobs);
    } else {
      setFilteredJobs(sharedJobs);
    }
  };

  const handleSearch = (filters: any) => {
    if (filters.searchTerm !== undefined) {
      setSearchTerm(filters.searchTerm);
    } else {
      setActiveFilters({...activeFilters, ...filters});
    }
  };

  const handleClearSearch = () => {
    setSearchTerm("");
    setActiveFilters({});
  };
  
  const handleSaveFilter = async (filter: Partial<AdvancedFilter>) => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from("saved_filters")
        .insert({
          name: filter.name,
          user_id: user.id,
          filter_type: "job",
          filter_config: filter
        })
        .select()
        .single();
        
      if (error) throw error;
      
      // Update local state
      setSavedFilters([...savedFilters, {
        id: data.id,
        name: data.name,
        jobFilter: filter.jobFilter
      }]);
      
      toast({
        title: "Filter saved",
        description: `Filter "${filter.name}" has been saved successfully.`
      });
    } catch (error) {
      console.error("Error saving filter:", error);
      toast({
        title: "Failed to save filter",
        description: "An error occurred while saving your filter.",
        variant: "destructive"
      });
    }
  };

  return {
    jobs,
    sharedJobs,
    filteredJobs,
    loading,
    loadingShared,
    activeTab,
    savedFilters,
    activeFilters,
    searchTerm,
    handleTabChange,
    handleSearch,
    handleClearSearch,
    handleSaveFilter,
    refreshJobs: fetchGenerationJobs,
    refreshSharedJobs: fetchSharedJobs
  };
}
