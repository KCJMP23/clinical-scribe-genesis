
import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { ShareDialogProps, SharedJobUser } from '@/types/shared_jobs';
import { ShareUserForm } from './ShareUserForm';
import { SharedUsersList } from './SharedUsersList';
import { ShareDialogHeader } from './ShareDialogHeader';
import { ShareDialogFooter } from './ShareDialogFooter';

export function ShareJobDialog({ jobId, isOpen, onClose, currentUser }: ShareDialogProps) {
  const [sharedWith, setSharedWith] = useState<SharedJobUser[]>([]);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [jobTitle, setJobTitle] = useState<string>("");
  const { toast } = useToast();

  // Fetch job title and current shares
  useEffect(() => {
    if (isOpen && jobId) {
      fetchJobDetails();
      // Since we're just simulating for now, we'll initialize with an empty array
      setSharedWith([]);
    }
  }, [isOpen, jobId]);

  const fetchJobDetails = async () => {
    if (!jobId) return;

    try {
      const { data, error } = await supabase
        .from('generation_jobs')
        .select('title')
        .eq('id', jobId)
        .single();

      if (error) throw error;
      setJobTitle(data.title);
    } catch (error) {
      console.error("Error fetching job details:", error);
    }
  };

  const handleShare = async (email: string, permission: string) => {
    if (!email || !permission || !jobId || !currentUser) {
      toast({
        title: "Missing information",
        description: "Please provide an email and permission level",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Find user by email
      const { data: userData, error: userError } = await supabase
        .from('profiles')
        .select('id')
        .eq('username', email)
        .maybeSingle();

      if (userError || !userData) {
        throw new Error("User not found with this email");
      }

      toast({
        title: "Sharing simulated",
        description: `The job would be shared with ${email} with ${permission} permissions`,
      });

      // Reset form
      setIsSubmitting(false);
    } catch (error: any) {
      toast({
        title: "Failed to share",
        description: error.message || "An unexpected error occurred",
        variant: "destructive"
      });
      setIsSubmitting(false);
    }
  };

  const handleRemoveShare = async (userId: string) => {
    if (!jobId || !userId) return;

    try {
      toast({
        title: "Access removed",
        description: "User's access would be removed in a real implementation",
      });
    } catch (error: any) {
      toast({
        title: "Failed to remove access",
        description: error.message || "An unexpected error occurred",
        variant: "destructive"
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <ShareDialogHeader jobTitle={jobTitle} />

        <div className="grid gap-4 py-4">
          <ShareUserForm 
            onShare={handleShare} 
            isSubmitting={isSubmitting} 
          />

          <div className="mt-2">
            <h4 className="text-sm font-medium mb-2">Shared with</h4>
            <SharedUsersList 
              users={sharedWith} 
              onRemoveUser={handleRemoveShare} 
            />
          </div>
        </div>

        <ShareDialogFooter onClose={onClose} />
      </DialogContent>
    </Dialog>
  );
}
