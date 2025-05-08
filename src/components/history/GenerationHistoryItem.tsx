
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { format } from "date-fns";
import { ExternalLink, Clock, Calendar, Share2, Users, User } from "lucide-react";
import { ShareJobDialog } from "@/components/history/ShareJobDialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useIsMobile } from "@/hooks/use-mobile";

// Extend the existing interface
export interface GenerationJob {
  id: string;
  title: string;
  description?: string;
  status: "queued" | "in_progress" | "completed" | "failed";
  progress: number;
  created_at: string;
  completed_at?: string;
  patient_count?: number;
  error_message?: string;
  configuration?: any;
  user_id: string;
  profiles?: {
    id: string;
    username?: string;
    full_name?: string;
    avatar_url?: string;
  };
  shared_permissions?: "view" | "edit";
}

interface GenerationHistoryItemProps {
  job: GenerationJob;
  onViewDetails: (id: string) => void;
  showShareButton?: boolean;
  showOwner?: boolean;
  isShared?: boolean;
  onShareClick?: (id: string) => void;
}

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
  
  // Format the creation date
  const formattedDate = format(new Date(job.created_at), "MMM d, yyyy");
  const formattedTime = format(new Date(job.created_at), "h:mm a");
  
  // Status badge styling
  const getStatusBadgeVariant = () => {
    switch (job.status) {
      case "completed": return "success";
      case "in_progress": return "default";
      case "queued": return "secondary";
      case "failed": return "destructive";
      default: return "outline";
    }
  };
  
  // Get formatted status text
  const getStatusText = () => {
    switch (job.status) {
      case "in_progress": return "In Progress";
      default: return job.status.charAt(0).toUpperCase() + job.status.slice(1);
    }
  };
  
  // Get user initials for avatar
  const getUserInitials = (user?: { full_name?: string; username?: string }) => {
    if (!user) return "U";
    
    const name = user.full_name || user.username || "";
    if (!name) return "U";
    
    const names = name.split(" ");
    if (names.length >= 2) {
      return `${names[0][0]}${names[1][0]}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  const handleShareButtonClick = (e: React.MouseEvent) => {
    e.stopPropagation();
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
            <Badge variant={getStatusBadgeVariant() as any} className={isMobile ? "text-xs px-1.5 py-0.5" : ""}>{getStatusText()}</Badge>
          </div>
        </CardHeader>
        <CardContent className={`pb-2 ${isMobile ? 'px-3' : ''}`}>
          <div className="space-y-4">
            {job.status === "in_progress" && (
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Progress</span>
                  <span>{job.progress}%</span>
                </div>
                <Progress value={job.progress} />
              </div>
            )}
            
            <div className={`flex flex-wrap gap-2 ${isMobile ? 'gap-y-1 text-xs' : 'gap-4 text-sm'} text-muted-foreground`}>
              <div className="flex items-center">
                <Calendar className={`${isMobile ? 'h-3 w-3' : 'h-4 w-4'} mr-1`} />
                {formattedDate}
              </div>
              <div className="flex items-center">
                <Clock className={`${isMobile ? 'h-3 w-3' : 'h-4 w-4'} mr-1`} />
                {formattedTime}
              </div>
              {job.patient_count && (
                <div className="flex items-center">
                  <Users className={`${isMobile ? 'h-3 w-3' : 'h-4 w-4'} mr-1`} />
                  {job.patient_count} patients
                </div>
              )}
              
              {showOwner && job.profiles && (
                <div className="flex items-center">
                  <Avatar className={`${isMobile ? 'h-4 w-4' : 'h-5 w-5'} mr-1`}>
                    <AvatarImage 
                      src={job.profiles.avatar_url} 
                      alt={job.profiles.full_name || job.profiles.username} 
                    />
                    <AvatarFallback className={`${isMobile ? 'text-[0.6rem]' : 'text-xs'}`}>
                      {getUserInitials(job.profiles)}
                    </AvatarFallback>
                  </Avatar>
                  <span>{job.profiles.full_name || job.profiles.username || "Unknown User"}</span>
                </div>
              )}
              
              {isShared && (
                <div className="flex items-center">
                  <Share2 className={`${isMobile ? 'h-3 w-3' : 'h-4 w-4'} mr-1`} />
                  <span>{job.shared_permissions === "edit" ? "Can edit" : "View only"}</span>
                </div>
              )}
            </div>
            
            {job.status === "failed" && job.error_message && (
              <div className={`mt-2 ${isMobile ? 'text-xs' : 'text-sm'} text-destructive`}>
                <strong>Error:</strong> {job.error_message}
              </div>
            )}
          </div>
        </CardContent>
        <CardFooter className={`pt-2 ${isMobile ? 'px-3 pb-3 flex-wrap' : ''}`}>
          <div className={`flex flex-wrap ${isMobile ? 'gap-1.5 w-full' : 'gap-2'}`}>
            <Button
              variant="default"
              size={isMobile ? "sm" : "sm"}
              className={isMobile ? "text-xs py-1 px-3 h-8 flex-1" : ""}
              onClick={() => onViewDetails(job.id)}
            >
              <ExternalLink className={`${isMobile ? 'h-3 w-3' : 'h-4 w-4'} mr-2`} />
              View Details
            </Button>
            
            {showShareButton && (
              <Button
                variant="outline"
                size={isMobile ? "sm" : "sm"}
                className={isMobile ? "text-xs py-1 px-3 h-8 flex-1" : ""}
                onClick={handleShareButtonClick}
              >
                <Share2 className={`${isMobile ? 'h-3 w-3' : 'h-4 w-4'} mr-2`} />
                Share Job
              </Button>
            )}
          </div>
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
