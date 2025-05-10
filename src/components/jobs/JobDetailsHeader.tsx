
import { Link } from "react-router-dom";
import { ArrowLeft, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { JobStatusBadge } from "@/components/history/JobStatusBadge";

interface JobDetailsHeaderProps {
  job: any;
  onShareClick: () => void;
}

export function JobDetailsHeader({ job, onShareClick }: JobDetailsHeaderProps) {
  return (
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
        <JobStatusBadge status={job.status} />
        <Button 
          variant="outline" 
          size="sm" 
          onClick={onShareClick}
          className="flex items-center gap-1.5"
        >
          <Share2 className="h-4 w-4" />
          Share
        </Button>
      </div>
    </div>
  );
}
