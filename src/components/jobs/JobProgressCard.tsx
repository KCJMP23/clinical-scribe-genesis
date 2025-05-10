
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface JobProgressCardProps {
  job: any;
}

export function JobProgressCard({ job }: JobProgressCardProps) {
  if (job.status !== "processing" && job.status !== "in_progress") {
    return null;
  }

  return (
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
  );
}
