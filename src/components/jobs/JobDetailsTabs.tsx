
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PatientList } from "@/components/patients/PatientList";
import { JobConfiguration } from "@/components/jobs/JobConfiguration";
import { JobLogs } from "@/components/jobs/JobLogs";
import { JobOverviewTab } from "./JobOverviewTab";
import { JobDetailsTabsProps } from "./types";

export function JobDetailsTabs({ job, patientIds, patientCount }: JobDetailsTabsProps) {
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab}>
      <TabsList className="mb-6 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="patients">Patients ({patientCount})</TabsTrigger>
        <TabsTrigger value="configuration">Configuration</TabsTrigger>
        <TabsTrigger value="logs">Logs</TabsTrigger>
      </TabsList>
      
      <TabsContent value="overview">
        <JobOverviewTab job={job} patientCount={patientCount} />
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
