
import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Share2 } from "lucide-react";
import { useSharedUsers } from '@/hooks/useSharedUsers';
import { ShareDialogProps } from '@/types/shared_jobs';
import { ShareUserForm } from './ShareUserForm';
import { SharedUsersList } from './SharedUsersList';

export function ShareJobDialog({ jobId, isOpen, onClose, currentUser }: ShareDialogProps) {
  const [jobTitle, setJobTitle] = useState<string>("");
  const { 
    sharedWith, 
    fetchJobDetails,
    fetchSharedUsers,
    handleShare,
    handleRemoveShare,
    isSubmitting
  } = useSharedUsers(jobId, currentUser);

  // Fetch job title and current shares
  useEffect(() => {
    if (isOpen && jobId) {
      fetchJobDetails();
      fetchSharedUsers();
    }
  }, [isOpen, jobId]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Share2 className="h-5 w-5" />
            Share Job
          </DialogTitle>
          <DialogDescription>
            {jobTitle ? `Share "${jobTitle}" with other users` : "Share this job with other users"}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <ShareUserForm 
            onShare={handleShare} 
            isSubmitting={isSubmitting} 
          />

          <SharedUsersList 
            sharedWith={sharedWith} 
            onRemoveShare={handleRemoveShare} 
          />
        </div>

        <div className="flex justify-end">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
