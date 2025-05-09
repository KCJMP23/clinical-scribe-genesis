
import React, { useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useAuth } from "@/contexts/AuthContext";
import { ShareDialogHeader } from "@/components/collaboration/ShareDialogHeader";
import { ShareDialogFooter } from "@/components/collaboration/ShareDialogFooter";
import { ShareUserForm } from "@/components/collaboration/ShareUserForm";
import { SharedUsersList } from "@/components/collaboration/SharedUsersList";
import { SharedJobUser } from '@/types/shared_jobs';

export interface ShareDialogProps {
  jobId: string;
  isOpen: boolean;
  onClose: () => void;
  currentUser?: any;
  jobTitle?: string;
}

export function ShareJobDialog({ 
  jobId, 
  isOpen, 
  onClose,
  currentUser,
  jobTitle = ""
}: ShareDialogProps) {
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sharedWith, setSharedWith] = useState<SharedJobUser[]>([]);
  
  // Simplified dummy handlers for this fix
  const handleShareWithUser = async (email: string, permission: string) => {
    setIsSubmitting(true);
    // Implementation logic
    setIsSubmitting(false);
  };
  
  const handleRemoveShare = async (userId: string) => {
    // Implementation logic
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <ShareDialogHeader jobTitle={jobTitle} />
        
        <div className="grid gap-4 py-4">
          <ShareUserForm 
            onShare={handleShareWithUser}
            isSubmitting={isSubmitting} 
          />
          
          <SharedUsersList 
            users={sharedWith}
            onRemoveUser={handleRemoveShare}
          />
        </div>
        
        <ShareDialogFooter onClose={onClose} />
      </DialogContent>
    </Dialog>
  );
}
