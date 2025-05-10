import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { ShareJobDialog } from "@/components/collaboration/ShareJobDialog";
import { useAuth } from "@/contexts/AuthContext";
import { PatientList } from "@/components/patients/PatientList";
import { JobConfiguration } from "@/components/jobs/JobConfiguration";
import { JobLogs } from "@/components/jobs/JobLogs";
import { ArrowLeft, Share2, AlertTriangle, CheckCircle, Clock, Loader2 } from "lucide-react";
import { JobStatusBadge } from "@/components/history/JobStatusBadge"; // Import the new component

const JobDetails = () => {
  const { jobId } = useParams<{ jobId: string }>();
  const [job, setJob] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    if (jobId) {
      fetchJobDetails();
    }
  }, [jobId]);

  const fetchJobDetails = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("generation_jobs")
        .select("*")
        .eq("id", jobId)
        .single();

      if (error) throw error;
      setJob(data);
    } catch (error) {
      console.error("Error fetching job details:", error);
    } finally {
      setLoading(false);
    }
  };

  // Fix the issue with getStatusBadge function
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 flex items-center gap-1"><CheckCircle className="h-3 w-3" /> Completed</Badge>;
      case "failed":
        return <Badge variant="destructive" className="flex items-center gap-1"><AlertTriangle className="h-3 w-3" /> Failed</Badge>;
      case "processing":
        return <Badge variant="default" className="flex items-center gap-1"><Loader2 className="h-3 w-3 animate-spin" /> Processing</Badge>;
      case "queued":
        return <Badge variant="secondary" className="flex items-center gap-1"><Clock className="h-3 w-3" /> Queued</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="page-container">
          <div className="flex items-center mb-6">
            <Button variant="ghost" size="sm" asChild className="mr-4">
              <Link to="/history"><ArrowLeft className="mr-1 h-4 w-4" /> Back to History</Link>
            </Button>
            <Skeleton className="h-8 w-64" />
          </div>
          <Card>
            <CardHeader>
              <Skeleton className="h-8 w-3/4 mb-2" />
              <Skeleton className="h-4 w-1/2" />
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }

  if (!job) {
    return (
      <Layout>
        <div className="page-container">
          <div className="flex items-center mb-6">
            <Button variant="ghost" size="sm" asChild className="mr-4">
              <Link to="/history"><ArrowLeft className="mr-1 h-4 w-4" /> Back to History</Link>
            </Button>
          </div>
          <Card>
            <CardHeader>
              <CardTitle>Job Not Found</CardTitle>
              <CardDescription>
                The requested job could not be found or you don't have permission to view it.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild>
                <Link to="/history">Return to History</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }

  // Fix the issue with job.configuration.patient_ids
  const patientIds = job.configuration && 
    typeof job.configuration === 'object' && 
    job.configuration !== null ? 
    // @ts-ignore - this is a known field in the configuration
    job.configuration.patient_ids || [] : 
    [];

  const patientCount = patientIds.length;

  return (
    <Layout>
      <div className="page-container">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="flex items-center">
            <Button variant="ghost" size="sm" asChild className="mr-4">
              <Link to="/history"><ArrowLeft className="mr-1 h-4 w-4" /> Back to History</Link>
            </Button>
            <div>
              <h1 className="page-title">{job.title}</h1>
              <p className="text-muted-foreground">Job ID: {job.id}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {getStatusBadge(job.status)}
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setShareDialogOpen(true)}
              className="flex items-center gap-1.5"
            >
              <Share2 className="h-4 w-4" />
              Share
            </Button>
          </div>
        </div>

        {job.status === "processing" && (
          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Processing: {job.progress}%</span>
                  <span>{job.progress === 100 ? "Finalizing..." : "Generating patients..."}</span>
                </div>
                <Progress value={job.progress} className="h-2" />
              </div>
            </CardContent>
          </Card>
        )}

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="patients">Patients ({patientCount})</TabsTrigger>
            <TabsTrigger value="configuration">Configuration</TabsTrigger>
            <TabsTrigger value="logs">Logs</TabsTrigger>
          </TabsList>
          
          <TabsContent value="overview">
            <Card>
              <CardHeader>
                <CardTitle>Job Overview</CardTitle>
                <CardDescription>
                  Summary of the generation job and its results
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-6 md:grid-cols-2">
                  <div>
                    <h3 className="text-lg font-medium mb-2">Details</h3>
                    <dl className="space-y-2">
                      <div className="flex justify-between">
                        <dt className="text-muted-foreground">Title:</dt>
                        <dd className="font-medium">{job.title}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-muted-foreground">Status:</dt>
                        <dd>{getStatusBadge(job.status)}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-muted-foreground">Created:</dt>
                        <dd>{new Date(job.created_at).toLocaleString()}</dd>
                      </div>
                      {job.completed_at && (
                        <div className="flex justify-between">
                          <dt className="text-muted-foreground">Completed:</dt>
                          <dd>{new Date(job.completed_at).toLocaleString()}</dd>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <dt className="text-muted-foreground">Patients Generated:</dt>
                        <dd>{job.patient_count || patientCount || 0}</dd>
                      </div>
                    </dl>
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-medium mb-2">Description</h3>
                    <p className="text-muted-foreground">
                      {job.description || "No description provided."}
                    </p>
                    
                    {job.error_message && (
                      <div className="mt-4 p-3 bg-destructive/10 border border-destructive/20 rounded-md">
                        <h4 className="text-destructive font-medium flex items-center gap-1 mb-1">
                          <AlertTriangle className="h-4 w-4" />
                          Error
                        </h4>
                        <p className="text-sm">{job.error_message}</p>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="patients">
            <PatientList patientIds={patientIds} />
          </TabsContent>
          
          <TabsContent value="configuration">
            <JobConfiguration configuration={job.configuration} />
          </TabsContent>
          
          <TabsContent value="logs">
            <JobLogs jobId={job.id} />
          </TabsContent>
        </Tabs>
      </div>
      
      {/* Share dialog */}
      <ShareJobDialog
        jobId={job.id}
        isOpen={shareDialogOpen}
        onClose={() => setShareDialogOpen(false)}
        currentUser={user}
      />
    </Layout>
  );
};

export default JobDetails;
