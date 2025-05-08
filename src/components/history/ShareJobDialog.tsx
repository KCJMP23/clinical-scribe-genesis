
import React, { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { ShareDialogHeader } from "./ShareDialogHeader";
import { ShareDialogFooter } from "./ShareDialogFooter";
import { ShareUserForm } from "./ShareUserForm";
import { SharedUsersList } from "./SharedUsersList";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useSharedUsers } from "@/hooks/useSharedUsers";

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
  jobTitle
}: ShareDialogProps) {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<"users" | "link">("users");
  
  const {
    sharedUsers,
    loading,
    handleShareWithUser,
    handleUpdatePermission,
    handleRemoveShare
  } = useSharedUsers(jobId, user);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <ShareDialogHeader 
          activeTab={activeTab}
          onTabChange={setActiveTab}
          jobTitle={jobTitle}
        />
        
        {activeTab === "users" ? (
          <>
            <ShareUserForm onShare={handleShareWithUser} />
            <SharedUsersList 
              users={sharedUsers}
              loading={loading} 
              onPermissionChange={handleUpdatePermission}
              onRemove={handleRemoveShare}
              currentUser={currentUser || user}
            />
          </>
        ) : (
          <ShareDialogFooter jobId={jobId} />
        )}
      </DialogContent>
    </Dialog>
  );
}
