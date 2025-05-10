
import { Badge } from "@/components/ui/badge";
import { CheckCircle, AlertTriangle, Clock, Loader2 } from "lucide-react";

interface JobStatusBadgeProps {
  status: string;
  isMobile?: boolean;
}

export function JobStatusBadge({ status, isMobile = false }: JobStatusBadgeProps) {
  // Status badge styling
  const getStatusBadgeVariant = () => {
    switch (status) {
      case "completed": return "success";
      case "in_progress": return "default";
      case "queued": return "secondary";
      case "failed": return "destructive";
      default: return "outline";
    }
  };
  
  // Get formatted status text
  const getStatusText = () => {
    switch (status) {
      case "in_progress": return "In Progress";
      default: return status.charAt(0).toUpperCase() + status.slice(1);
    }
  };

  return (
    <Badge 
      variant={getStatusBadgeVariant() as any} 
      className={isMobile ? "text-xs px-1.5 py-0.5" : ""}
    >
      {status === "completed" && <CheckCircle className="h-3 w-3 mr-1" />}
      {status === "failed" && <AlertTriangle className="h-3 w-3 mr-1" />}
      {status === "in_progress" && <Loader2 className="h-3 w-3 mr-1 animate-spin" />}
      {status === "queued" && <Clock className="h-3 w-3 mr-1" />}
      {getStatusText()}
    </Badge>
  );
}
