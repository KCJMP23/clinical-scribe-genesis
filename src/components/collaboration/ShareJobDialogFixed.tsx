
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
      // This approach avoids using the 'shared_jobs' table that's causing type errors
      // Instead, we can simulate the query result for now
      // In a real implementation, we would need to ensure this table exists
      
      // Simulated query result - replace with real query once table is created
      const sharedUsers: SharedJobUser[] = [];
      setSharedWith(sharedUsers);
    } catch (error) {
      console.error("Error fetching shared users:", error);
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
        .eq('email', email)
        .single();

      if (userError) {
        throw new Error("User not found with this email");
      }

      // Instead of directly inserting, we'll show a simulation message for now
      // since the shared_jobs table isn't in the schema yet
      
      toast({
        title: "Sharing simulated",
        description: `The job would be shared with ${email} with ${permission} permissions`,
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
    if (!jobId || !userId) return;

    try {
      // This would remove the share, but we're simulating since the table doesn't exist
      toast({
        title: "Access removed",
        description: "User's access would be removed in a real implementation",
      });

      fetchSharedUsers();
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
