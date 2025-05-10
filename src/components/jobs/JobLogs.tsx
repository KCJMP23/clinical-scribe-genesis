
import { Card, CardContent } from "@/components/ui/card";
import { LoadingState } from "@/components/ui/loading-state";
import { JobLogDisplay } from "./JobLogDisplay";
import { useJobLogs } from "@/hooks/useJobLogs";

interface JobLogsProps {
  jobId: string;
}

export function JobLogs({ jobId }: JobLogsProps) {
  const { logs, loading } = useJobLogs(jobId);

  if (loading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <LoadingState text="Loading logs..." />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="pt-6">
        {logs.length > 0 ? (
          <JobLogDisplay logs={logs} />
        ) : (
          <p className="text-muted-foreground">No logs available for this job.</p>
        )}
      </CardContent>
    </Card>
  );
}
