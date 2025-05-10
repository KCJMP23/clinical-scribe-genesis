
import { Button } from "@/components/ui/button";
import { ExternalLink, Share2 } from "lucide-react";

interface JobActionsProps {
  onViewDetails: () => void;
  onShareClick?: () => void;
  showShareButton?: boolean;
  isMobile?: boolean;
}

export function JobActions({ 
  onViewDetails, 
  onShareClick, 
  showShareButton = false,
  isMobile = false 
}: JobActionsProps) {
  return (
    <div className={`flex flex-wrap ${isMobile ? 'gap-1.5 w-full' : 'gap-2'}`}>
      <Button
        variant="default"
        size={isMobile ? "sm" : "sm"}
        className={isMobile ? "text-xs py-1 px-3 h-8 flex-1" : ""}
        onClick={onViewDetails}
      >
        <ExternalLink className={`${isMobile ? 'h-3 w-3' : 'h-4 w-4'} mr-2`} />
        View Details
      </Button>
      
      {showShareButton && (
        <Button
          variant="outline"
          size={isMobile ? "sm" : "sm"}
          className={isMobile ? "text-xs py-1 px-3 h-8 flex-1" : ""}
          onClick={onShareClick}
        >
          <Share2 className={`${isMobile ? 'h-3 w-3' : 'h-4 w-4'} mr-2`} />
          Share Job
        </Button>
      )}
    </div>
  );
}
