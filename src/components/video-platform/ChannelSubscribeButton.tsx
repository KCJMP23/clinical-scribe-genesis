
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Bell } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";

interface ChannelSubscribeButtonProps {
  channelId: string;
  subscriberCount: number;
}

export function ChannelSubscribeButton({ 
  channelId,
  subscriberCount
}: ChannelSubscribeButtonProps) {
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [count, setCount] = useState(subscriberCount);
  const { toast } = useToast();
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      checkSubscription();
    }
  }, [user, channelId]);

  const checkSubscription = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from("subscriptions")
        .select("*")
        .eq("user_id", user.id)
        .eq("channel_id", channelId)
        .maybeSingle();
      
      if (error) throw error;
      
      setIsSubscribed(!!data);
    } catch (error) {
      console.error("Error checking subscription:", error);
    }
  };

  const toggleSubscription = async () => {
    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please sign in to subscribe to channels",
        variant: "destructive",
      });
      return;
    }
    
    setLoading(true);
    
    try {
      if (isSubscribed) {
        // Unsubscribe
        const { error } = await supabase
          .from("subscriptions")
          .delete()
          .eq("user_id", user.id)
          .eq("channel_id", channelId);
        
        if (error) throw error;
        
        // Update channel subscriber count
        await supabase.rpc("decrement_subscriber_count", { channel_id: channelId });
        
        setIsSubscribed(false);
        setCount((prev) => Math.max(0, prev - 1));
        
        toast({
          title: "Unsubscribed",
          description: "You have unsubscribed from this channel",
        });
      } else {
        // Subscribe
        const { error } = await supabase
          .from("subscriptions")
          .insert({
            user_id: user.id,
            channel_id: channelId
          });
        
        if (error) throw error;
        
        // Update channel subscriber count
        await supabase.rpc("increment_subscriber_count", { channel_id: channelId });
        
        setIsSubscribed(true);
        setCount((prev) => prev + 1);
        
        toast({
          title: "Subscribed",
          description: "You have subscribed to this channel",
        });
      }
    } catch (error: any) {
      console.error("Error toggling subscription:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to update subscription",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      variant={isSubscribed ? "default" : "outline"}
      className={isSubscribed ? "gap-1" : ""}
      disabled={loading}
      onClick={toggleSubscription}
    >
      {isSubscribed && <Bell className="h-4 w-4" />}
      {isSubscribed ? "Subscribed" : "Subscribe"}
    </Button>
  );
}
