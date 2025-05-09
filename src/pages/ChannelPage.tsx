
import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { VideoGrid } from "@/components/video-platform/VideoGrid";
import { Skeleton } from "@/components/ui/skeleton";
import { ChannelSubscribeButton } from "@/components/video-platform/ChannelSubscribeButton";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ChannelPage() {
  const { channelId } = useParams<{ channelId: string }>();
  const [channel, setChannel] = useState<any>(null);
  const [videos, setVideos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (channelId) {
      fetchChannelData();
    }
  }, [channelId]);

  const fetchChannelData = async () => {
    try {
      setLoading(true);
      
      // Fetch channel details
      const { data: channelData, error: channelError } = await supabase
        .from("channels")
        .select("*")
        .eq("id", channelId)
        .single();
      
      if (channelError) throw channelError;
      setChannel(channelData);
      
      // Fetch channel videos
      const { data: videoData, error: videoError } = await supabase
        .from("videos")
        .select("*, video_categories(*)")
        .eq("channel_id", channelId)
        .order("created_at", { ascending: false });
      
      if (videoError) throw videoError;
      setVideos(videoData || []);
      
    } catch (error) {
      console.error("Error fetching channel data:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container py-8 space-y-6">
        <div className="flex gap-4 items-center">
          <Skeleton className="h-24 w-24 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-8 w-60" />
            <Skeleton className="h-4 w-40" />
          </div>
        </div>
        <Skeleton className="h-40 w-full" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-40 rounded-lg" />
          <Skeleton className="h-40 rounded-lg" />
          <Skeleton className="h-40 rounded-lg" />
        </div>
      </div>
    );
  }

  if (!channel) {
    return (
      <div className="container py-8">
        <h1 className="text-2xl font-bold">Channel not found</h1>
        <p className="text-muted-foreground">The requested channel does not exist.</p>
      </div>
    );
  }

  return (
    <div className="container py-8 space-y-8">
      <div className="flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
        <div className="flex gap-4 items-center">
          <div className="h-24 w-24 rounded-full bg-muted flex items-center justify-center overflow-hidden">
            {channel.thumbnail_url ? (
              <img 
                src={channel.thumbnail_url} 
                alt={channel.name} 
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-4xl font-bold text-muted-foreground">
                {channel.name.charAt(0)}
              </span>
            )}
          </div>
          
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">{channel.name}</h1>
            <p className="text-muted-foreground">
              {formatSubscriberCount(channel.subscriber_count)} subscribers
            </p>
          </div>
        </div>
        
        <ChannelSubscribeButton 
          channelId={channel.id} 
          subscriberCount={channel.subscriber_count} 
        />
      </div>
      
      {channel.description && (
        <div className="bg-muted/20 p-4 rounded-lg">
          <p className="whitespace-pre-line">{channel.description}</p>
        </div>
      )}
      
      <Tabs defaultValue="videos" className="w-full">
        <TabsList>
          <TabsTrigger value="videos">Videos</TabsTrigger>
          <TabsTrigger value="about">About</TabsTrigger>
        </TabsList>
        
        <TabsContent value="videos" className="py-4">
          {videos.length > 0 ? (
            <VideoGrid videos={videos} />
          ) : (
            <div className="text-center py-10">
              <p className="text-muted-foreground">No videos found for this channel</p>
            </div>
          )}
        </TabsContent>
        
        <TabsContent value="about" className="py-4">
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-medium">Description</h3>
              <p className="mt-2 whitespace-pre-line">{channel.description || "No description available."}</p>
            </div>
            
            <div>
              <h3 className="text-lg font-medium">Channel Details</h3>
              <ul className="mt-2 space-y-1">
                <li>
                  <span className="text-muted-foreground">Created:</span>{" "}
                  {new Date(channel.created_at).toLocaleDateString()}
                </li>
                <li>
                  <span className="text-muted-foreground">Total Videos:</span>{" "}
                  {videos.length}
                </li>
                <li>
                  <span className="text-muted-foreground">Subscribers:</span>{" "}
                  {formatSubscriberCount(channel.subscriber_count)}
                </li>
              </ul>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function formatSubscriberCount(count: number): string {
  if (count >= 1000000) {
    return `${(count / 1000000).toFixed(1)}M`;
  } else if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}K`;
  }
  return count.toString();
}
