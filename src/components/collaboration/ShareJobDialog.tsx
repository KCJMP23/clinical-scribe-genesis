
import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Share2, Trash2, UserPlus } from "lucide-react";
import { ShareDialogProps, SharedJobUser } from '@/types/shared_jobs';

export function ShareJobDialog({ jobId, isOpen, onClose, currentUser }: ShareDialogProps) {
  const [email, setEmail] = useState<string>("");
  const [permission, setPermission] = useState<string>("view");
  const [sharedWith, setSharedWith] = useState<SharedJobUser[]>([]);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [jobTitle, setJobTitle] = useState<string>("");
  const { toast } = useToast();

  // Fetch job title and current shares
  useEffect(() => {
    if (isOpen && jobId) {
      fetchJobDetails();
      fetchSharedUsers();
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
      const sharedUsers: SharedJobUser[] = data.map(share => ({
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

  const handleShare = async () => {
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

      setEmail("");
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
          <div className="flex items-center gap-2">
            <Input
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex-grow"
            />
            <Select
              value={permission}
              onValueChange={setPermission}
            >
              <SelectTrigger className="w-[100px]">
                <SelectValue placeholder="Permission" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="view">View</SelectItem>
                <SelectItem value="edit">Edit</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
              </SelectContent>
            </Select>
            <Button 
              onClick={handleShare} 
              size="sm" 
              disabled={isSubmitting}
            >
              <UserPlus className="h-4 w-4 mr-1" />
              Share
            </Button>
          </div>

          <div className="mt-2">
            <h4 className="text-sm font-medium mb-2">Shared with</h4>
            {sharedWith.length === 0 ? (
              <p className="text-sm text-muted-foreground">This job has not been shared with anyone yet</p>
            ) : (
              <div className="space-y-2">
                {sharedWith.map((user) => (
                  <div key={user.id} className="flex items-center justify-between bg-muted/50 p-2 rounded-md">
                    <div>
                      <p className="text-sm font-medium">{user.email}</p>
                      <p className="text-xs text-muted-foreground capitalize">{user.permissions}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveShare(user.id)}
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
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
