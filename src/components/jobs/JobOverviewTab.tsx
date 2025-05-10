
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle } from "lucide-react";
import { JobStatusBadge } from "./JobStatusBadge";
import { JobOverviewTabProps } from "./types";

export function JobOverviewTab({ job, patientCount }: JobOverviewTabProps) {
  return (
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
                <dd><JobStatusBadge status={job.status} /></dd>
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
  );
}
