
import React from 'react';
import { DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Share2 } from "lucide-react";

export interface ShareDialogHeaderProps {
  jobTitle: string;
}

export function ShareDialogHeader({ jobTitle }: ShareDialogHeaderProps) {
  return (
    <DialogHeader>
      <DialogTitle className="flex items-center gap-2">
        <Share2 className="h-5 w-5" />
        Share Job
      </DialogTitle>
      <DialogDescription>
        {jobTitle ? `Share "${jobTitle}" with other users` : "Share this job with other users"}
      </DialogDescription>
    </DialogHeader>
  );
}
