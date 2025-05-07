
import { useState } from 'react';
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { SharedJobUser } from '@/types/shared_jobs';

export function useSharedUsers(jobId: string, currentUser: any) {
  const [sharedWith, setSharedWith] = useState<SharedJobUser[]>([]);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [jobTitle, setJobTitle] = useState<string>("");
  const { toast } = useToast();

  const fetchJobDetails = async () => {
    if (!jobId) return "";

    try {
      const { data, error } = await supabase
        .from('generation_jobs')
        .select('title')
        .eq('id', jobId)
        .single();

      if (error) throw error;
      setJobTitle(data.title);
      return data.title;
    } catch (error) {
      console.error("Error fetching job details:", error);
      return "";
    }
  };

  const fetchSharedUsers = async () => {
    if (!jobId) return;

    try {
      // Query the shared_jobs table to get all users this job is shared with
      const { data, error } = await supabase
        .from('shared_jobs')
        .select(`
          id,
          permissions,
          profiles:shared_with_id (
            id, 
            email:username
          )
        `)
        .eq('job_id', jobId);

      if (error) throw error;

      // Transform the data into the format we need
      const sharedUsers: SharedJobUser[] = data.map((share: any) => ({
        id: share.profiles.id,
        email: share.profiles.email || 'No email',
        permissions: share.permissions as 'view' | 'edit' | 'admin'
      }));

      setSharedWith(sharedUsers);
    } catch (error) {
      console.error("Error fetching shared users:", error);
      toast({
        title: "Error",
        description: "Failed to load shared users",
        variant: "destructive"
      });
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
      // First find the user by email
      const { data: userData, error: userError } = await supabase
        .from('profiles')
        .select('id')
        .eq('username', email)
        .single();

      if (userError) {
        throw new Error("User not found with this email");
      }

      // Check if sharing with self
      if (userData.id === currentUser.id) {
        throw new Error("You cannot share a job with yourself");
      }

      // Check if already shared with this user
      const isAlreadyShared = sharedWith.some(user => user.id === userData.id);
      if (isAlreadyShared) {
        throw new Error("This job is already shared with this user");
      }

      // Insert into shared_jobs table
      const { error: shareError } = await supabase
        .from('shared_jobs')
        .insert({
          job_id: jobId,
          user_id: currentUser.id,
          shared_with_id: userData.id,
          permissions: permission
        });

      if (shareError) throw shareError;

      toast({
        title: "Job shared",
        description: `Job has been shared with ${email} successfully`,
      });

      fetchSharedUsers();
    } catch (error: any) {
      toast({
        title: "Failed to share",
        description: error.message || "An unexpected error occurred",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRemoveShare = async (userId: string) => {
    if (!jobId || !userId || !currentUser) return;

    try {
      // Delete the share record
      const { error } = await supabase
        .from('shared_jobs')
        .delete()
        .eq('job_id', jobId)
        .eq('shared_with_id', userId)
        .eq('user_id', currentUser.id);

      if (error) throw error;

      toast({
        title: "Access removed",
        description: "User's access to this job has been removed",
      });

      // Update the UI by removing the user from the list
      setSharedWith(sharedWith.filter(user => user.id !== userId));
    } catch (error: any) {
      toast({
        title: "Failed to remove access",
        description: error.message || "An unexpected error occurred",
        variant: "destructive"
      });
    }
  };

  return {
    sharedWith,
    jobTitle,
    isSubmitting,
    fetchJobDetails,
    fetchSharedUsers,
    handleShare,
    handleRemoveShare
  };
}
