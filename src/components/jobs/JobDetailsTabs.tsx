
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PatientList } from "@/components/patients/PatientList";
import { JobConfiguration } from "@/components/jobs/JobConfiguration";
import { JobLogs } from "@/components/jobs/JobLogs";
import { AlertTriangle, CheckCircle, Clock, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface JobDetailsTabsProps {
  job: any;
  patientIds: string[];
  patientCount: number;
}

export function JobDetailsTabs({ job, patientIds, patientCount }: JobDetailsTabsProps) {
  const [activeTab, setActiveTab] = useState("overview");

  // Status badge styling for overview tab
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 flex items-center gap-1"><CheckCircle className="h-3 w-3" /> Completed</Badge>;
      case "failed":
        return <Badge variant="destructive" className="flex items-center gap-1"><AlertTriangle className="h-3 w-3" /> Failed</Badge>;
      case "processing":
      case "in_progress":
        return <Badge variant="default" className="flex items-center gap-1"><Loader2 className="h-3 w-3 animate-spin" /> Processing</Badge>;
      case "queued":
        return <Badge variant="secondary" className="flex items-center gap-1"><Clock className="h-3 w-3" /> Queued</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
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
  );
}
