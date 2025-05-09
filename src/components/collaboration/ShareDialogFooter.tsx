
import React from 'react';
import { Button } from "@/components/ui/button";

export interface ShareDialogFooterProps {
  onClose: () => void;
}

export function ShareDialogFooter({ onClose }: ShareDialogFooterProps) {
  return (
    <div className="flex justify-end">
      <Button variant="outline" onClick={onClose}>
        Close
      </Button>
    </div>
  );
}
