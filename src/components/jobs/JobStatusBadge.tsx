
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, CheckCircle, Clock, Loader2 } from "lucide-react";

interface JobStatusBadgeProps {
  status: string;
}

export function JobStatusBadge({ status }: JobStatusBadgeProps) {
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
}
