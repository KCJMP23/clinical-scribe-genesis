
import { Calendar, Clock, Users, Share2, User } from "lucide-react";
import { format } from "date-fns";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { GenerationJob } from "./types";

interface JobMetadataProps {
  job: GenerationJob;
  showOwner?: boolean;
  isShared?: boolean;
  isMobile?: boolean;
}

export function JobMetadata({ job, showOwner = false, isShared = false, isMobile = false }: JobMetadataProps) {
  const formattedDate = format(new Date(job.created_at), "MMM d, yyyy");
  const formattedTime = format(new Date(job.created_at), "h:mm a");
  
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

  return (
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
  );
}
