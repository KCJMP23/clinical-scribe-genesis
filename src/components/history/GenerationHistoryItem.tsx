
import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Clock, FileText, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export interface GenerationJob {
  id: string;
  status: "running" | "completed" | "failed";
  progress: number;
  title: string;
  description: string;
  created_at: string;
  completed_at?: string;
  error_message?: string;
  patient_count?: number;
  user_id: string;
  configuration?: any;
}

interface GenerationHistoryItemProps {
  job: GenerationJob;
  onViewDetails: (jobId: string) => void;
}

export const GenerationHistoryItem = ({ job, onViewDetails }: GenerationHistoryItemProps) => {
  const getStatusIcon = () => {
    switch (job.status) {
      case "running":
        return <Loader2 className="h-5 w-5 text-blue-500 animate-spin" />;
      case "completed":
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case "failed":
        return <AlertCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Clock className="h-5 w-5 text-gray-500" />;
    }
  };

  const formatTime = (dateString: string) => {
    try {
      return formatDistanceToNow(new Date(dateString), { addSuffix: true });
    } catch (error) {
      return "Invalid date";
    }
  };

  return (
    <Card className="mb-4 overflow-hidden">
      <CardContent className="p-0">
        <div className="flex flex-col sm:flex-row items-start">
          <div className="p-4 flex-1 w-full">
            <div className="flex items-center gap-2 mb-2">
              {getStatusIcon()}
              <h3 className="font-medium text-base">{job.title}</h3>
            </div>
            
            <p className="text-sm text-muted-foreground mb-3">{job.description}</p>
            
            <div className="flex items-center gap-4 mb-2 text-xs text-muted-foreground">
              <div className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                <span>Started {formatTime(job.created_at)}</span>
              </div>
              
              {job.patient_count && (
                <div className="flex items-center gap-1">
                  <FileText className="h-3 w-3" />
                  <span>{job.patient_count} patients</span>
                </div>
              )}
            </div>
            
            {job.status === "running" && (
              <div className="space-y-1">
                <Progress value={job.progress} className="h-2" />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Progress: {Math.round(job.progress)}%</span>
                  <span>Estimated time remaining: Calculating...</span>
                </div>
              </div>
            )}
            
            {job.status === "failed" && job.error_message && (
              <div className="mt-2 text-sm text-red-500">
                Error: {job.error_message}
              </div>
            )}
          </div>
          
          <div className="p-4 flex items-center justify-end border-t sm:border-t-0 sm:border-l w-full sm:w-auto">
            <Button 
              variant="outline"
              onClick={() => onViewDetails(job.id)}
              className="w-full sm:w-auto"
            >
              View Details
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
