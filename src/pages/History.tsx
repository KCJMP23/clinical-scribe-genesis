import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { GenerationHistoryItem, GenerationJob } from "@/components/history/GenerationHistoryItem";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Search, FilterX, Users } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { AdvancedSearch } from "@/components/search/AdvancedSearch";
import { AdvancedFilter } from "@/types/collaboration";
import { ShareJobDialog } from "@/components/collaboration/ShareJobDialog";

const History = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [jobs, setJobs] = useState<GenerationJob[]>([]);
  const [sharedJobs, setSharedJobs] = useState<GenerationJob[]>([]);
  const [filteredJobs, setFilteredJobs] = useState<GenerationJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingShared, setLoadingShared] = useState(true);
  const [activeTab, setActiveTab] = useState<string>("my-jobs");
  const [savedFilters, setSavedFilters] = useState<AdvancedFilter[]>([]);
  const [activeFilters, setActiveFilters] = useState<Record<string, any>>({});
  const { toast } = useToast();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  // Add state for sharing dialog
  const [shareJobDialogOpen, setShareJobDialogOpen] = useState<boolean>(false);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);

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

  // Add function to open share dialog
  const handleOpenShareDialog = (jobId: string) => {
    setSelectedJobId(jobId);
    setShareJobDialogOpen(true);
  };
  
  const handleViewDetails = (jobId: string) => {
    navigate(`/job/${jobId}`);
  };

  const handleClearSearch = () => {
    setSearchTerm("");
    setActiveFilters({});
  };
  
  const handleTabChange = (value: string) => {
    setActiveTab(value);
    
    if (value === "my-jobs") {
      setFilteredJobs(jobs);
    } else {
      setFilteredJobs(sharedJobs);
    }
  };
  
  const handleAdvancedSearch = (filters: any) => {
    setActiveFilters(filters);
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
  
  const activeFilterCount = useMemo(() => {
    return Object.keys(activeFilters).length;
  }, [activeFilters]);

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
        
        {/* Add ShareJobDialog */}
        {selectedJobId && (
          <ShareJobDialog
            jobId={selectedJobId}
            isOpen={shareJobDialogOpen}
            onClose={() => setShareJobDialogOpen(false)}
            currentUser={user}
          />
        )}

        <Tabs defaultValue="my-jobs" value={activeTab} onValueChange={handleTabChange}>
          <TabsList>
            <TabsTrigger value="my-jobs">My Jobs</TabsTrigger>
            <TabsTrigger value="shared-jobs">
              <Users className="h-4 w-4 mr-1.5" />
              Shared With Me
            </TabsTrigger>
          </TabsList>

          {/* Inside the Tabs content, update the GenerationHistoryItem to include the sharing handler */}
          <TabsContent value="my-jobs" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-0">
                  <div>
                    <CardTitle>My Jobs</CardTitle>
                    <CardDescription>Your recent patient data generation jobs</CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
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
                    <AdvancedSearch 
                      onSearch={handleAdvancedSearch}
                      onSaveFilter={handleSaveFilter}
                      savedFilters={savedFilters}
                      filterType="job"
                    />
                  </div>
                </div>
                
                {activeFilterCount > 0 && (
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-sm text-muted-foreground">Active filters:</span>
                    {activeFilters.status?.map((status: string) => (
                      <Badge key={status} variant="secondary">
                        Status: {status.charAt(0).toUpperCase() + status.slice(1)}
                      </Badge>
                    ))}
                    {activeFilters.dateRange?.some((d: string) => d) && (
                      <Badge variant="secondary">
                        Date filtered
                      </Badge>
                    )}
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="h-6 px-2"
                      onClick={handleClearSearch}
                    >
                      <FilterX className="h-3 w-3 mr-1" />
                      Clear all
                    </Button>
                  </div>
                )}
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
                        {searchTerm || activeFilterCount > 0
                          ? "No jobs match your search criteria. Try adjusting your filters."
                          : "You haven't generated any patients yet. Get started by creating a new generation job."}
                      </p>
                      {searchTerm || activeFilterCount > 0 ? (
                        <Button variant="outline" onClick={handleClearSearch}>
                          Clear Search & Filters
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
                        showShareButton={true}
                        onShareClick={handleOpenShareDialog}
                      />
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="shared-jobs" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-0">
                  <div>
                    <CardTitle>Shared Jobs</CardTitle>
                    <CardDescription>Generation jobs that others have shared with you</CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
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
                    <AdvancedSearch 
                      onSearch={handleAdvancedSearch}
                      onSaveFilter={handleSaveFilter}
                      savedFilters={savedFilters}
                      filterType="job"
                    />
                  </div>
                </div>
                
                {activeFilterCount > 0 && (
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-sm text-muted-foreground">Active filters:</span>
                    {activeFilters.status?.map((status: string) => (
                      <Badge key={status} variant="secondary">
                        Status: {status.charAt(0).toUpperCase() + status.slice(1)}
                      </Badge>
                    ))}
                    {activeFilters.dateRange?.some((d: string) => d) && (
                      <Badge variant="secondary">
                        Date filtered
                      </Badge>
                    )}
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="h-6 px-2"
                      onClick={handleClearSearch}
                    >
                      <FilterX className="h-3 w-3 mr-1" />
                      Clear all
                    </Button>
                  </div>
                )}
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {loadingShared ? (
                    <div className="text-center py-12">
                      <div className="h-12 w-12 rounded-full border-4 border-primary border-t-transparent animate-spin mx-auto mb-4"></div>
                      <p className="text-sm text-muted-foreground">Loading shared jobs...</p>
                    </div>
                  ) : filteredJobs.length === 0 ? (
                    <div className="text-center py-12">
                      <div className="rounded-full p-3 bg-muted inline-block mb-4">
                        <Users className="h-6 w-6 text-muted-foreground" />
                      </div>
                      <h3 className="text-lg font-medium">No shared jobs found</h3>
                      <p className="text-muted-foreground mt-2 mb-4">
                        {searchTerm || activeFilterCount > 0
                          ? "No shared jobs match your search criteria."
                          : "No one has shared any generation jobs with you yet."}
                      </p>
                      {searchTerm || activeFilterCount > 0 ? (
                        <Button variant="outline" onClick={handleClearSearch}>
                          Clear Search & Filters
                        </Button>
                      ) : null}
                    </div>
                  ) : (
                    filteredJobs.map(job => (
                      <GenerationHistoryItem 
                        key={job.id} 
                        job={job} 
                        onViewDetails={handleViewDetails}
                        showOwner={true}
                        isShared={true}
                      />
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
};

export default History;
