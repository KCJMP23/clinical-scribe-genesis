
import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  ArrowLeft, Clock, CheckCircle, AlertCircle, 
  Loader2, FileText, Download, Users, Settings, Plus,
  ChartPie, ChartBar
} from "lucide-react";
import { formatDistanceToNow, format } from "date-fns";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { GenerationJob } from "@/components/history/GenerationHistoryItem";
import { 
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent
} from "@/components/ui/chart";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from "recharts";
import PatientStatistics from "@/components/patients/PatientStatistics";

const JobDetails = () => {
  const { jobId } = useParams<{ jobId: string }>();
  const [job, setJob] = useState<GenerationJob | null>(null);
  const [loading, setLoading] = useState(true);
  const [patientStats, setPatientStats] = useState<any>(null);
  const { toast } = useToast();
  const { user } = useAuth();

  useEffect(() => {
    const fetchJobDetails = async () => {
      if (!jobId || !user) return;

      try {
        const { data, error } = await supabase
          .from("generation_jobs")
          .select("*")
          .eq("id", jobId)
          .eq("user_id", user.id)
          .single();

        if (error) throw error;
        
        setJob(data as GenerationJob);
        
        // If job is completed, fetch patient statistics
        if (data.status === "completed") {
          fetchPatientStatistics();
        }
      } catch (error: any) {
        console.error("Error fetching job details:", error.message);
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to load job details"
        });
      } finally {
        setLoading(false);
      }
    };

    const fetchPatientStatistics = async () => {
      // This would be a real API call to get patient statistics
      // For now, we'll use mock data
      const mockStats = {
        ageGroups: [
          { name: '0-18', value: job?.configuration?.ageRange?.min === 0 ? 30 : 10 },
          { name: '19-35', value: 25 },
          { name: '36-50', value: 20 },
          { name: '51-65', value: 15 },
          { name: '65+', value: 10 }
        ],
        conditions: [
          { name: 'Hypertension', count: 42 },
          { name: 'Diabetes', count: 28 },
          { name: 'Asthma', count: 18 },
          { name: 'Depression', count: 15 },
          { name: 'Anxiety', count: 12 }
        ],
        medications: [
          { name: 'Lisinopril', count: 35 },
          { name: 'Metformin', count: 25 },
          { name: 'Albuterol', count: 20 },
          { name: 'Sertraline', count: 18 },
          { name: 'Atorvastatin', count: 15 }
        ]
      };
      
      setPatientStats(mockStats);
    };

    fetchJobDetails();

    // Set up a real-time subscription for updates to this job
    if (jobId && user) {
      const channel = supabase
        .channel(`job-${jobId}`)
        .on('postgres_changes', 
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'generation_jobs',
            filter: `id=eq.${jobId}`
          },
          (payload) => {
            console.log('Job update:', payload);
            setJob(payload.new as GenerationJob);
            
            // If job just completed, fetch patient statistics
            if (payload.new.status === "completed" && payload.old.status === "running") {
              fetchPatientStatistics();
            }
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [jobId, user, toast]);

  const getStatusBadge = () => {
    if (!job) return null;
    
    switch (job.status) {
      case "running":
        return <Badge className="bg-blue-500 hover:bg-blue-600">Running</Badge>;
      case "completed":
        return <Badge className="bg-green-500 hover:bg-green-600">Completed</Badge>;
      case "failed":
        return <Badge className="bg-red-500 hover:bg-red-600">Failed</Badge>;
      default:
        return <Badge>Unknown</Badge>;
    }
  };

  const getStatusIcon = () => {
    if (!job) return null;
    
    switch (job.status) {
      case "running":
        return <Loader2 className="h-6 w-6 text-blue-500 animate-spin" />;
      case "completed":
        return <CheckCircle className="h-6 w-6 text-green-500" />;
      case "failed":
        return <AlertCircle className="h-6 w-6 text-red-500" />;
      default:
        return <Clock className="h-6 w-6 text-gray-500" />;
    }
  };

  const formatTime = (dateString: string) => {
    try {
      return formatDistanceToNow(new Date(dateString), { addSuffix: true });
    } catch (error) {
      return "Invalid date";
    }
  };

  const formatDateFull = (dateString: string) => {
    try {
      return format(new Date(dateString), "MMM d, yyyy 'at' h:mm a");
    } catch (error) {
      return "Invalid date";
    }
  };

  // Demo chart data for gender distribution
  const genderData = [
    { name: 'Male', value: job?.configuration?.gender === 'M' ? 100 : job?.configuration?.gender === 'F' ? 0 : 55 },
    { name: 'Female', value: job?.configuration?.gender === 'F' ? 100 : job?.configuration?.gender === 'M' ? 0 : 45 }
  ];
  
  const GENDER_COLORS = ['#3b82f6', '#ec4899'];
  const AGE_COLORS = ['#60a5fa', '#93c5fd', '#bfdbfe', '#dbeafe', '#eff6ff'];
  const CONDITION_COLORS = ['#8b5cf6', '#a78bfa', '#c4b5fd', '#ddd6fe', '#ede9fe'];

  if (loading) {
    return (
      <Layout>
        <div className="container py-4 px-4 md:py-8 max-w-screen-lg mx-auto">
          <div className="flex items-center justify-center py-12">
            <div className="flex flex-col items-center gap-2">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
              <p className="text-sm text-muted-foreground">Loading job details...</p>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (!job) {
    return (
      <Layout>
        <div className="container py-4 px-4 md:py-8 max-w-screen-lg mx-auto">
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="rounded-full bg-muted p-3 mb-4">
              <FileText className="h-6 w-6 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium mb-1">Job not found</h3>
            <p className="text-muted-foreground text-sm mb-4 max-w-md">
              The generation job you're looking for doesn't exist or you don't have permission to view it.
            </p>
            <Button asChild>
              <Link to="/history">
                <ArrowLeft className="w-4 h-4 mr-2" /> Back to History
              </Link>
            </Button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container py-4 px-4 md:py-8 max-w-screen-lg mx-auto">
        <div className="mb-6">
          <Link to="/history" className="flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors mb-2">
            <ArrowLeft className="w-4 h-4 mr-1" /> Back to Generation History
          </Link>
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-2">
                {getStatusIcon()}
                <h1 className="text-xl sm:text-2xl font-bold">{job.title}</h1>
                <div>{getStatusBadge()}</div>
              </div>
              <p className="text-muted-foreground text-sm mt-1">{job.description}</p>
            </div>
            <div className="flex-shrink-0">
              <Button variant="outline" size="sm" className="ml-2">
                <Download className="w-4 h-4 mr-2" /> Export Data
              </Button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Job Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="rounded-lg border p-3 shadow-sm">
                      <div className="text-xs text-muted-foreground uppercase">Status</div>
                      <div className="mt-1 font-semibold">
                        {job.status === "running" ? "Running" : 
                         job.status === "completed" ? "Completed" : "Failed"}
                      </div>
                    </div>
                    <div className="rounded-lg border p-3 shadow-sm">
                      <div className="text-xs text-muted-foreground uppercase">Patients</div>
                      <div className="mt-1 font-semibold">{job.patient_count || "N/A"}</div>
                    </div>
                    <div className="rounded-lg border p-3 shadow-sm">
                      <div className="text-xs text-muted-foreground uppercase">Started</div>
                      <div className="mt-1 font-semibold">{formatTime(job.created_at)}</div>
                    </div>
                    <div className="rounded-lg border p-3 shadow-sm">
                      <div className="text-xs text-muted-foreground uppercase">Completed</div>
                      <div className="mt-1 font-semibold">
                        {job.completed_at ? formatTime(job.completed_at) : "Not completed"}
                      </div>
                    </div>
                  </div>

                  {job.status === "running" && (
                    <div className="space-y-1">
                      <Progress value={job.progress} className="h-2" />
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>Progress: {Math.round(job.progress)}%</span>
                        <span>Estimated time remaining: Calculating...</span>
                      </div>
                    </div>
                  )}

                  {job.status === "failed" && job.error_message && (
                    <div className="mt-4 p-4 border border-red-200 bg-red-50 text-red-600 rounded-md">
                      <div className="font-semibold">Error Details:</div>
                      <div className="mt-1 text-sm">{job.error_message}</div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Tabs defaultValue="summary">
              <TabsList className="mb-4">
                <TabsTrigger value="summary">Summary</TabsTrigger>
                <TabsTrigger value="demographics">Demographics</TabsTrigger>
                <TabsTrigger value="medical">Medical Data</TabsTrigger>
                <TabsTrigger value="config">Configuration</TabsTrigger>
                <TabsTrigger value="patients">Generated Patients</TabsTrigger>
              </TabsList>
              
              <TabsContent value="summary">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg">Generation Summary</CardTitle>
                    <CardDescription>
                      Overview of the generated patient data and settings used
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                      <div>
                        <h4 className="font-medium mb-4">Patient Demographics</h4>
                        <div className="aspect-square max-w-[250px] mx-auto">
                          <ChartContainer config={{ male: { color: "#3b82f6" }, female: { color: "#ec4899" } }}>
                            <PieChart>
                              <Pie
                                data={genderData}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                outerRadius="80%"
                                innerRadius="60%"
                                dataKey="value"
                                nameKey="name"
                              >
                                {genderData.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={GENDER_COLORS[index % GENDER_COLORS.length]} />
                                ))}
                              </Pie>
                              <ChartTooltip content={<ChartTooltipContent />} />
                            </PieChart>
                          </ChartContainer>
                          <div className="text-center text-sm font-medium mt-2">Gender Distribution</div>
                        </div>
                      </div>
                      
                      <div>
                        <h4 className="font-medium mb-4">Generation Stats</h4>
                        <div className="space-y-3">
                          <div className="flex justify-between pb-2 border-b">
                            <span className="text-muted-foreground">Location</span>
                            <span className="font-medium">
                              {job.configuration?.location || "Not specified"}
                            </span>
                          </div>
                          <div className="flex justify-between pb-2 border-b">
                            <span className="text-muted-foreground">Age Range</span>
                            <span className="font-medium">
                              {job.configuration?.ageRange?.min || "0"} - {job.configuration?.ageRange?.max || "100"} years
                            </span>
                          </div>
                          <div className="flex justify-between pb-2 border-b">
                            <span className="text-muted-foreground">AI Enhanced</span>
                            <span className="font-medium">
                              {job.configuration?.useAI === false ? "No" : "Yes"}
                            </span>
                          </div>
                          <div className="flex justify-between pb-2 border-b">
                            <span className="text-muted-foreground">Processing Duration</span>
                            <span className="font-medium">
                              {job.completed_at ? 
                                `${Math.round((new Date(job.completed_at).getTime() - new Date(job.created_at).getTime()) / 1000)} seconds` : 
                                "In progress..."}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="demographics">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg">Demographic Analysis</CardTitle>
                    <CardDescription>
                      Detailed breakdown of patient demographics
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {job.status === "completed" ? (
                      <div className="space-y-8">
                        <div>
                          <h4 className="font-medium mb-4 flex items-center gap-2">
                            <ChartPie className="h-5 w-5 text-muted-foreground" />
                            Age Distribution
                          </h4>
                          <div className="h-72 w-full">
                            {patientStats && (
                              <ChartContainer config={{ ageGroup: { color: "#3b82f6" } }}>
                                <BarChart
                                  data={patientStats.ageGroups}
                                  margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                                >
                                  <XAxis dataKey="name" />
                                  <YAxis />
                                  <Tooltip />
                                  <Legend />
                                  <Bar dataKey="value" name="Patients" fill="#3b82f6" />
                                </BarChart>
                              </ChartContainer>
                            )}
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          <div>
                            <h4 className="font-medium mb-4">Geographic Distribution</h4>
                            <div className="h-60 w-full">
                              {job.configuration?.location ? (
                                <div className="border rounded-lg p-4 h-full flex items-center justify-center">
                                  <div className="text-center">
                                    <div className="text-2xl font-bold mb-2">{job.configuration.location}</div>
                                    <div className="text-muted-foreground">100% of patients</div>
                                  </div>
                                </div>
                              ) : (
                                <div className="border rounded-lg p-4 h-full flex items-center justify-center">
                                  <div className="text-center text-muted-foreground">
                                    No location data available
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                          
                          <div>
                            <h4 className="font-medium mb-4">Gender Distribution</h4>
                            <div className="h-60 w-full">
                              <ChartContainer config={{ male: { color: "#3b82f6" }, female: { color: "#ec4899" } }}>
                                <PieChart>
                                  <Pie
                                    data={genderData}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={true}
                                    outerRadius="80%"
                                    innerRadius="0%"
                                    dataKey="value"
                                    nameKey="name"
                                    label={(entry) => `${entry.name}: ${entry.value}%`}
                                  >
                                    {genderData.map((entry, index) => (
                                      <Cell key={`cell-${index}`} fill={GENDER_COLORS[index % GENDER_COLORS.length]} />
                                    ))}
                                  </Pie>
                                  <Tooltip />
                                </PieChart>
                              </ChartContainer>
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <div className="rounded-full bg-muted p-3 inline-flex mb-4">
                          <ChartPie className="h-6 w-6 text-muted-foreground" />
                        </div>
                        <h3 className="text-lg font-medium mb-2">Demographics Not Available</h3>
                        <p className="text-muted-foreground max-w-md mx-auto">
                          {job.status === "running" 
                            ? "Patient generation is still in progress. Demographics will be available once the job completes."
                            : "Could not retrieve demographic data for this job."}
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="medical">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg">Medical Data Analysis</CardTitle>
                    <CardDescription>
                      Detailed breakdown of conditions, medications, and medical history
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {job.status === "completed" && patientStats ? (
                      <div className="space-y-8">
                        <div>
                          <h4 className="font-medium mb-4 flex items-center gap-2">
                            <ChartBar className="h-5 w-5 text-muted-foreground" />
                            Common Conditions
                          </h4>
                          <div className="h-72 w-full">
                            <ChartContainer config={{ condition: { color: "#8b5cf6" } }}>
                              <BarChart
                                data={patientStats.conditions}
                                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                              >
                                <XAxis dataKey="name" />
                                <YAxis />
                                <Tooltip />
                                <Legend />
                                <Bar dataKey="count" name="Patients" fill="#8b5cf6" />
                              </BarChart>
                            </ChartContainer>
                          </div>
                        </div>
                        
                        <div>
                          <h4 className="font-medium mb-4">Common Medications</h4>
                          <div className="h-72 w-full">
                            <ChartContainer config={{ medication: { color: "#ec4899" } }}>
                              <BarChart
                                data={patientStats.medications}
                                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                              >
                                <XAxis dataKey="name" />
                                <YAxis />
                                <Tooltip />
                                <Legend />
                                <Bar dataKey="count" name="Prescriptions" fill="#ec4899" />
                              </BarChart>
                            </ChartContainer>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <div className="rounded-full bg-muted p-3 inline-flex mb-4">
                          <ChartBar className="h-6 w-6 text-muted-foreground" />
                        </div>
                        <h3 className="text-lg font-medium mb-2">Medical Data Not Available</h3>
                        <p className="text-muted-foreground max-w-md mx-auto">
                          {job.status === "running" 
                            ? "Patient generation is still in progress. Medical data will be available once the job completes."
                            : "Could not retrieve medical data for this job."}
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="config">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg">Generation Configuration</CardTitle>
                    <CardDescription>
                      Detailed settings used for this generation job
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      <div>
                        <h4 className="font-medium mb-3">Basic Settings</h4>
                        <div className="space-y-3">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="rounded-lg border p-3 shadow-sm">
                              <div className="text-xs text-muted-foreground uppercase">Patient Count</div>
                              <div className="mt-1 font-semibold">{job.patient_count || "Not specified"}</div>
                            </div>
                            <div className="rounded-lg border p-3 shadow-sm">
                              <div className="text-xs text-muted-foreground uppercase">Location</div>
                              <div className="mt-1 font-semibold">{job.configuration?.location || "Not specified"}</div>
                            </div>
                            <div className="rounded-lg border p-3 shadow-sm">
                              <div className="text-xs text-muted-foreground uppercase">Gender Filter</div>
                              <div className="mt-1 font-semibold">
                                {job.configuration?.gender === 'M' ? "Male only" : 
                                 job.configuration?.gender === 'F' ? "Female only" : 
                                 "Any gender"}
                              </div>
                            </div>
                            <div className="rounded-lg border p-3 shadow-sm">
                              <div className="text-xs text-muted-foreground uppercase">Age Range</div>
                              <div className="mt-1 font-semibold">
                                {job.configuration?.ageRange ? 
                                  `${job.configuration.ageRange.min} - ${job.configuration.ageRange.max} years` : 
                                  "Not specified"}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div>
                        <h4 className="font-medium mb-3">Advanced Options</h4>
                        <div className="space-y-3">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="rounded-lg border p-3 shadow-sm">
                              <div className="text-xs text-muted-foreground uppercase">Save to Database</div>
                              <div className="mt-1 font-semibold">
                                {job.configuration?.saveToDatabase === false ? "No" : "Yes"}
                              </div>
                            </div>
                            <div className="rounded-lg border p-3 shadow-sm">
                              <div className="text-xs text-muted-foreground uppercase">Use AI Enhancement</div>
                              <div className="mt-1 font-semibold">
                                {job.configuration?.useAI === false ? "No" : "Yes"}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      {job.configuration?.modules && (
                        <div>
                          <h4 className="font-medium mb-3">Modules</h4>
                          <div className="rounded-lg border p-3 shadow-sm">
                            <div className="text-xs text-muted-foreground uppercase">Selected Modules</div>
                            <div className="mt-2 flex flex-wrap gap-2">
                              {job.configuration.modules.map((module: string, index: number) => (
                                <Badge key={index} variant="outline">{module}</Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                      
                      {job.configuration?.customInstructions && (
                        <div>
                          <h4 className="font-medium mb-3">Custom Instructions</h4>
                          <div className="rounded-lg border p-3 shadow-sm">
                            <div className="text-xs text-muted-foreground uppercase mb-2">AI Instructions</div>
                            <div className="text-sm whitespace-pre-wrap">
                              {job.configuration.customInstructions}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="patients">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg">Generated Patients</CardTitle>
                    <CardDescription>
                      View patient records created by this job
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {job.status === "completed" ? (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium">Patient List</h4>
                          <Button variant="outline" size="sm">
                            <Users className="w-4 h-4 mr-2" /> View All Patients
                          </Button>
                        </div>
                        
                        <div className="rounded-lg border shadow-sm">
                          <div className="p-4">
                            <div className="text-center py-8">
                              <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                              <h4 className="text-lg font-medium mb-2">Patient Data Available</h4>
                              <p className="text-muted-foreground mb-4 max-w-md mx-auto">
                                {job.patient_count} patients were successfully generated.
                                Visit the Patients page to view detailed records.
                              </p>
                              <Button asChild>
                                <Link to="/patients">
                                  View Patient Records
                                </Link>
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : job.status === "running" ? (
                      <div className="text-center py-8">
                        <Loader2 className="h-12 w-12 mx-auto text-muted-foreground animate-spin mb-4" />
                        <h4 className="text-lg font-medium mb-2">Generation in Progress</h4>
                        <p className="text-muted-foreground mb-4">
                          Patient data is currently being generated. 
                          Come back later to see the results.
                        </p>
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <AlertCircle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                        <h4 className="text-lg font-medium mb-2">No Patient Data Available</h4>
                        <p className="text-muted-foreground mb-4">
                          This job did not complete successfully.
                          Try generating new patient data.
                        </p>
                        <Button asChild>
                          <Link to="/generate">
                            Generate New Patients
                          </Link>
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
          
          <div className="space-y-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Job Details</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Created At</div>
                    <div>{formatDateFull(job.created_at)}</div>
                  </div>
                  
                  {job.completed_at && (
                    <div>
                      <div className="text-sm text-muted-foreground mb-1">Completed At</div>
                      <div>{formatDateFull(job.completed_at)}</div>
                    </div>
                  )}
                  
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Job ID</div>
                    <div className="font-mono text-sm">{job.id}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <Button variant="outline" className="w-full justify-start">
                    <Download className="mr-2 h-4 w-4" />
                    Export Data
                  </Button>
                  
                  {job.status === "completed" && (
                    <Button variant="outline" className="w-full justify-start">
                      <Settings className="mr-2 h-4 w-4" />
                      Use as Template
                    </Button>
                  )}
                  
                  <Button variant="outline" className="w-full justify-start" asChild>
                    <Link to="/generate">
                      <Plus className="mr-2 h-4 w-4" />
                      New Generation
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default JobDetails;
