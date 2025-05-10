
import { useState } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ShareJobDialog } from "@/components/history/ShareJobDialog";
import { useIsMobile } from "@/hooks/use-mobile";
import { JobStatusBadge } from "./JobStatusBadge";
import { JobMetadata } from "./JobMetadata";
import { JobProgress } from "./JobProgress";
import { JobActions } from "./JobActions";
import { GenerationHistoryItemProps, GenerationJob } from "./types";

export { type GenerationJob } from "./types";

export function GenerationHistoryItem({ 
  job, 
  onViewDetails,
  showShareButton = false,
  showOwner = false,
  isShared = false,
  onShareClick
}: GenerationHistoryItemProps) {
  const [isShareDialogOpen, setIsShareDialogOpen] = useState(false);
  const isMobile = useIsMobile();

  // Fixed the handleShareButtonClick to pass the MouseEvent argument
  const handleShareButtonClick = () => {
    if (onShareClick) {
      onShareClick(job.id);
    } else {
      setIsShareDialogOpen(true);
    }
  };
  
  return (
    <>
      <Card className={isShared ? "border-l-4 border-l-primary" : ""}>
        <CardHeader className={`pb-2 ${isMobile ? 'px-3 py-3' : ''}`}>
          <div className="flex flex-wrap justify-between items-start gap-2">
            <div className="space-y-1">
              <CardTitle className={`${isMobile ? 'text-base' : 'text-lg'}`}>{job.title}</CardTitle>
              <CardDescription className={isMobile ? "text-xs" : ""}>{job.description || "No description provided"}</CardDescription>
            </div>
            <JobStatusBadge status={job.status} isMobile={isMobile} />
          </div>
        </CardHeader>
        <CardContent className={`pb-2 ${isMobile ? 'px-3' : ''}`}>
          <div className="space-y-4">
            {job.status === "in_progress" && <JobProgress progress={job.progress} />}
            
            <JobMetadata job={job} showOwner={showOwner} isShared={isShared} isMobile={isMobile} />
            
            {job.status === "failed" && job.error_message && (
              <div className={`mt-2 ${isMobile ? 'text-xs' : 'text-sm'} text-destructive`}>
                <strong>Error:</strong> {job.error_message}
              </div>
            )}
          </div>
        </CardContent>
        <CardFooter className={`pt-2 ${isMobile ? 'px-3 pb-3 flex-wrap' : ''}`}>
          <JobActions 
            onViewDetails={() => onViewDetails(job.id)}
            onShareClick={showShareButton ? handleShareButtonClick : undefined}
            showShareButton={showShareButton}
            isMobile={isMobile}
          />
        </CardFooter>
      </Card>
      
      {showShareButton && !onShareClick && (
        <ShareJobDialog
          jobId={job.id}
          jobTitle={job.title}
          isOpen={isShareDialogOpen}
          onClose={() => setIsShareDialogOpen(false)}
        />
      )}
    </>
  );
}
