
import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { JobComment } from "@/types/collaboration";
import { Send, User } from "lucide-react";

interface JobCommentsProps {
  jobId: string;
}

export function JobComments({ jobId }: JobCommentsProps) {
  const [comments, setComments] = useState<JobComment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();
  
  useEffect(() => {
    fetchComments();
    
    // Set up realtime subscription - commented out since the job_comments table
    // doesn't appear to exist yet in the database schema
    /*
    const channel = supabase
      .channel('job-comments')
      .on('postgres_changes', 
        {
          event: '*',
          schema: 'public',
          table: 'job_comments',
          filter: `job_id=eq.${jobId}`
        }, 
        (payload) => {
          console.log('Comment change received:', payload);
          fetchComments();
        }
      )
      .subscribe();
      
    return () => {
      supabase.removeChannel(channel);
    };
    */
  }, [jobId]);
  
  const fetchComments = async () => {
    try {
      setIsLoading(true);
      
      // Since we don't have a job_comments table yet, we'll just return an empty array
      // In a real implementation, this would fetch from the job_comments table
      /*
      const { data, error } = await supabase
        .from("job_comments")
        .select(`
          *,
          profiles:user_id (
            id,
            username,
            full_name,
            avatar_url
          )
        `)
        .eq("job_id", jobId)
        .order("created_at", { ascending: true });
        
      if (error) throw error;
      
      // Process and format comments
      const formattedComments: JobComment[] = data.map(comment => ({
        id: comment.id,
        job_id: comment.job_id,
        user_id: comment.user_id,
        content: comment.content,
        created_at: comment.created_at,
        updated_at: comment.updated_at,
        user: comment.profiles ? {
          id: comment.profiles.id,
          username: comment.profiles.username,
          full_name: comment.profiles.full_name,
          avatar_url: comment.profiles.avatar_url
        } : undefined
      }));
      
      setComments(formattedComments);
      */
      
      // Temporary solution: empty array until job_comments table is created
      setComments([]);
      
    } catch (error: any) {
      console.error("Error fetching comments:", error);
      toast({
        title: "Failed to load comments",
        description: error.message || "Could not load comments for this job",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleSubmitComment = async () => {
    if (!user) {
      toast({
        title: "Not logged in",
        description: "You need to be logged in to add comments.",
        variant: "destructive"
      });
      return;
    }
    
    if (!newComment.trim()) {
      toast({
        title: "Empty comment",
        description: "Please enter a comment before submitting.",
        variant: "destructive"
      });
      return;
    }
    
    try {
      setIsSubmitting(true);
      
      // Since we don't have a job_comments table yet, we'll just show a toast
      // In a real implementation, this would insert into the job_comments table
      /*
      const { error } = await supabase
        .from("job_comments")
        .insert({
          job_id: jobId,
          user_id: user.id,
          content: newComment.trim()
        });
        
      if (error) throw error;
      */
      
      setNewComment("");
      toast({
        title: "Comment feature coming soon",
        description: "The comments functionality will be available after database setup."
      });
      
    } catch (error: any) {
      console.error("Error adding comment:", error);
      toast({
        title: "Comment failed",
        description: error.message || "Failed to add your comment",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  // Format date to a readable string
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    }).format(date);
  };
  
  // Get initials from name for avatar fallback
  const getInitials = (name?: string) => {
    if (!name) return "U";
    
    const names = name.split(" ");
    if (names.length >= 2) {
      return `${names[0][0]}${names[1][0]}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Comments & Discussion</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Comments List */}
        <div className="space-y-4 max-h-80 overflow-y-auto pr-2">
          {isLoading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : comments.length === 0 ? (
            <div className="text-center py-6 text-muted-foreground">
              <p>No comments yet. Be the first to add a comment!</p>
            </div>
          ) : (
            comments.map((comment) => (
              <div key={comment.id} className="flex space-x-3">
                <Avatar className="h-8 w-8">
                  <AvatarImage 
                    src={comment.user?.avatar_url} 
                    alt={comment.user?.full_name || comment.user?.username} 
                  />
                  <AvatarFallback>
                    {getInitials(comment.user?.full_name || comment.user?.username)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="bg-muted p-3 rounded-md">
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-medium text-sm">
                        {comment.user?.full_name || comment.user?.username || "Unknown User"}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {formatDate(comment.created_at)}
                      </span>
                    </div>
                    <p className="text-sm whitespace-pre-wrap">{comment.content}</p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
        
        {/* Comment Input */}
        {user ? (
          <div className="flex items-end space-x-2 pt-2">
            <div className="flex-shrink-0">
              <Avatar className="h-8 w-8">
                {/* You would need to get user's avatar from profile */}
                <AvatarFallback>
                  <User className="h-4 w-4" />
                </AvatarFallback>
              </Avatar>
            </div>
            <div className="flex-grow">
              <Textarea
                placeholder="Add a comment..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className="resize-none"
                rows={2}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && e.ctrlKey) {
                    handleSubmitComment();
                  }
                }}
              />
              <div className="text-xs text-muted-foreground mt-1">
                Press Ctrl+Enter to submit
              </div>
            </div>
            <Button 
              size="sm" 
              onClick={handleSubmitComment} 
              disabled={isSubmitting || !newComment.trim()}
            >
              <Send className="h-4 w-4" />
              <span className="sr-only">Send</span>
            </Button>
          </div>
        ) : (
          <div className="text-center py-2 text-muted-foreground">
            <p>You need to be logged in to add comments.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
