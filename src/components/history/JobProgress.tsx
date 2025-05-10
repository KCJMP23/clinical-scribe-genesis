
import { Progress } from "@/components/ui/progress";

interface JobProgressProps {
  progress: number;
}

export function JobProgress({ progress }: JobProgressProps) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>Progress</span>
        <span>{progress}%</span>
      </div>
      <Progress value={progress} />
    </div>
  );
}
