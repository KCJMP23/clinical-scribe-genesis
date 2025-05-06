
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Share, User, Search } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { TeamMember } from "@/types/collaboration";

interface ShareJobDialogProps {
  jobId: string;
  jobTitle: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onShareComplete?: () => void;
}

export function ShareJobDialog({ jobId, jobTitle, open, onOpenChange, onShareComplete }: ShareJobDialogProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [foundUsers, setFoundUsers] = useState<TeamMember[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [permission, setPermission] = useState<"view" | "edit">("view");
  const [isSearching, setIsSearching] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      toast({
        title: "Search field empty",
        description: "Please enter a username or email to search.",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsSearching(true);
      const searchTerm = searchQuery.toLowerCase().trim();
      
      // Search by email or username
      const { data, error } = await supabase
        .from("profiles")
        .select("id, username, full_name, avatar_url")
        .or(`username.ilike.%${searchTerm}%,email.ilike.%${searchTerm}%`)
        .neq("id", user?.id); // Don't include current user
      
      if (error) throw error;
      
      // Convert to TeamMember format
      setFoundUsers(
        data?.map(user => ({
          id: user.id,
          name: user.full_name || user.username || "Unknown User",
          email: "", // Email not accessible via profiles table for privacy
          role: "viewer" as const,
          avatar_url: user.avatar_url
        })) || []
      );
      
      if (data?.length === 0) {
        toast({
          title: "No users found",
          description: "No users match your search criteria.",
        });
      }
    } catch (error: any) {
      console.error("Error searching users:", error);
      toast({
        title: "Search failed",
        description: error.message || "Failed to search for users.",
        variant: "destructive",
      });
    } finally {
      setIsSearching(false);
    }
  };

  const handleShare = async () => {
    if (!selectedUserId) {
      toast({
        title: "No user selected",
        description: "Please select a user to share with.",
        variant: "destructive",
      });
      return;
    }
    
    try {
      setIsSharing(true);
      
      // First check if this job is already shared with this user
      const { data: existingShares, error: checkError } = await supabase
        .from("shared_jobs")
        .select("*")
        .eq("job_id", jobId)
        .eq("shared_with_id", selectedUserId);
        
      if (checkError) throw checkError;
      
      if (existingShares && existingShares.length > 0) {
        // Update existing share
        const { error: updateError } = await supabase
          .from("shared_jobs")
          .update({ permissions: permission })
          .eq("job_id", jobId)
          .eq("shared_with_id", selectedUserId);
          
        if (updateError) throw updateError;
        
        toast({
          title: "Share updated",
          description: `Updated sharing permissions for this job.`,
        });
      } else {
        // Create new share
        const { error: insertError } = await supabase
          .from("shared_jobs")
          .insert({
            job_id: jobId,
            user_id: user?.id,
            shared_with_id: selectedUserId,
            permissions: permission
          });
          
        if (insertError) throw insertError;
        
        toast({
          title: "Job shared",
          description: `Successfully shared "${jobTitle}" with the selected user.`,
        });
      }
      
      // Reset form
      setSelectedUserId(null);
      setSearchQuery("");
      setFoundUsers([]);
      
      if (onShareComplete) {
        onShareComplete();
      }
      
      onOpenChange(false);
    } catch (error: any) {
      console.error("Error sharing job:", error);
      toast({
        title: "Share failed",
        description: error.message || "Failed to share the job.",
        variant: "destructive",
      });
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Share Generation Job</DialogTitle>
          <DialogDescription>
            Share "{jobTitle}" with team members for collaboration.
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="search">Find by username or email</Label>
            <div className="flex space-x-2">
              <div className="flex-grow relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search"
                  placeholder="Enter username or email..."
                  className="pl-8"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                />
              </div>
              <Button 
                onClick={handleSearch} 
                disabled={isSearching || !searchQuery.trim()}
              >
                {isSearching ? "Searching..." : "Search"}
              </Button>
            </div>
          </div>
          
          {foundUsers.length > 0 && (
            <div className="grid gap-2">
              <Label>Select User</Label>
              <Select value={selectedUserId || ""} onValueChange={setSelectedUserId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a user" />
                </SelectTrigger>
                <SelectContent>
                  {foundUsers.map((user) => (
                    <SelectItem key={user.id} value={user.id}>
                      <div className="flex items-center">
                        {user.avatar_url ? (
                          <img 
                            src={user.avatar_url} 
                            alt={user.name} 
                            className="h-6 w-6 rounded-full mr-2" 
                          />
                        ) : (
                          <User className="h-4 w-4 mr-2 text-muted-foreground" />
                        )}
                        {user.name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          
          {selectedUserId && (
            <div className="grid gap-2">
              <Label htmlFor="permission">Permission Level</Label>
              <Select value={permission} onValueChange={(val) => setPermission(val as "view" | "edit")}>
                <SelectTrigger id="permission">
                  <SelectValue placeholder="Select permission" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="view">View only</SelectItem>
                  <SelectItem value="edit">Can edit</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button 
            onClick={handleShare}
            disabled={isSharing || !selectedUserId}
            className="ml-2"
          >
            <Share className="mr-2 h-4 w-4" />
            {isSharing ? "Sharing..." : "Share"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
