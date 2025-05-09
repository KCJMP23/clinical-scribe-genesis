
import { useState, useEffect, useRef } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { 
  ClosedCaption, 
  PlaySquare, 
  ThumbsUp, 
  MessageSquare,
  Share2,
  Save,
  Bell
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Video } from "./types";
import { ChannelSubscribeButton } from "./ChannelSubscribeButton";
import { TranscriptViewer } from "./TranscriptViewer";

interface VideoPlayerProps {
  videoId: string;
}

export function VideoPlayer({ videoId }: VideoPlayerProps) {
  const [video, setVideo] = useState<Video | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [captionsEnabled, setCaptionsEnabled] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  
  useEffect(() => {
    const fetchVideo = async () => {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from("videos")
          .select("*, video_categories(*), channels(*)")
          .eq("id", videoId)
          .single();
        
        if (error) throw error;
        
        setVideo(data);
        
        // Update view count
        await supabase
          .from("videos")
          .update({ view_count: (data.view_count || 0) + 1 })
          .eq("id", videoId);
          
      } catch (err: any) {
        console.error("Error fetching video:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    
    if (videoId) {
      fetchVideo();
    }
  }, [videoId]);
  
  const toggleCaptions = () => {
    if (videoRef.current) {
      const tracks = videoRef.current.textTracks;
      if (tracks.length > 0) {
        for (let i = 0; i < tracks.length; i++) {
          tracks[i].mode = captionsEnabled ? 'hidden' : 'showing';
        }
      }
      setCaptionsEnabled(!captionsEnabled);
    }
  };
  
  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="w-full aspect-video rounded-lg" />
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>
    );
  }
  
  if (error || !video) {
    return (
      <div className="text-center py-10">
        <h3 className="text-xl font-bold">Error loading video</h3>
        <p className="text-muted-foreground">{error || "Video not found"}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="relative bg-black rounded-lg overflow-hidden">
        <video
          ref={videoRef}
          src={video.url}
          poster={video.thumbnail_url}
          controls
          autoPlay
          className="w-full aspect-video"
        >
          {video.transcript && (
            <track 
              kind="subtitles" 
              src={`data:text/vtt;base64,${btoa(`WEBVTT\n\n00:00:00.000 --> 99:59:59.999\n${video.transcript}`)}`}
              srcLang="en" 
              label="English" 
            />
          )}
          Your browser does not support the video tag.
        </video>
      </div>
      
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl font-bold">{video.title}</h1>
          <div className="flex flex-wrap gap-2 items-center mt-2">
            <span className="text-muted-foreground">{formatViewCount(video.view_count)} views</span>
            <span className="text-muted-foreground">•</span>
            {video.is_accredited && (
              <>
                <Badge variant="outline" className="text-primary border-primary/30 bg-primary/10">
                  {video.accreditation_type || "Accredited"}
                </Badge>
                <span className="text-muted-foreground">•</span>
              </>
            )}
            <span className="text-muted-foreground">
              {new Date(video.created_at).toLocaleDateString()}
            </span>
          </div>
        </div>
        
        <div className="flex flex-wrap gap-3 md:justify-between items-center">
          <div className="flex items-center gap-4">
            <Button variant="outline" size="sm">
              <ThumbsUp className="mr-1 h-4 w-4" /> Like
            </Button>
            <Button variant="outline" size="sm">
              <MessageSquare className="mr-1 h-4 w-4" /> Comment
            </Button>
            <Button variant="outline" size="sm">
              <Share2 className="mr-1 h-4 w-4" /> Share
            </Button>
            <Button variant="outline" size="sm">
              <Save className="mr-1 h-4 w-4" /> Save
            </Button>
          </div>
          
          <div className="flex items-center gap-2">
            {video.transcript && (
              <Button 
                variant={captionsEnabled ? "default" : "outline"} 
                size="sm"
                onClick={toggleCaptions}
              >
                <ClosedCaption className="mr-1 h-4 w-4" />
                {captionsEnabled ? "CC On" : "CC Off"}
              </Button>
            )}
          </div>
        </div>
        
        <div className="flex flex-wrap md:items-center gap-4 p-4 border rounded-lg">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
              {video.channels?.thumbnail_url ? (
                <img 
                  src={video.channels.thumbnail_url} 
                  alt={video.channels?.name} 
                  className="h-full w-full rounded-full object-cover"
                />
              ) : (
                <PlaySquare className="h-6 w-6 text-muted-foreground" />
              )}
            </div>
            <div>
              <h3 className="font-medium">{video.channels?.name}</h3>
              <p className="text-sm text-muted-foreground">
                {formatSubscriberCount(video.channels?.subscriber_count || 0)} subscribers
              </p>
            </div>
          </div>
          
          <div className="ml-auto">
            <ChannelSubscribeButton 
              channelId={video.channel_id} 
              subscriberCount={video.channels?.subscriber_count || 0} 
            />
          </div>
        </div>
        
        <Tabs defaultValue="description" className="w-full">
          <TabsList>
            <TabsTrigger value="description">Description</TabsTrigger>
            {video.transcript && <TabsTrigger value="transcript">Transcript</TabsTrigger>}
          </TabsList>
          <TabsContent value="description" className="p-4 bg-muted/30 rounded-md mt-2">
            <p className="whitespace-pre-line">{video.description}</p>
            
            {video.video_categories && (
              <div className="mt-4">
                <h4 className="text-sm font-medium mb-1">Category:</h4>
                <Badge variant="outline">{video.video_categories.name}</Badge>
              </div>
            )}
            
            {video.is_accredited && video.accreditation_type && (
              <div className="mt-4">
                <h4 className="text-sm font-medium mb-1">Accreditation:</h4>
                <p className="text-sm">{video.accreditation_type}</p>
              </div>
            )}
          </TabsContent>
          
          {video.transcript && (
            <TabsContent value="transcript" className="mt-2">
              <TranscriptViewer transcript={video.transcript} videoRef={videoRef} />
            </TabsContent>
          )}
        </Tabs>
      </div>
    </div>
  );
}

function formatViewCount(count: number): string {
  if (count >= 1000000) {
    return `${(count / 1000000).toFixed(1)}M`;
  } else if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}K`;
  }
  return count.toString();
}

function formatSubscriberCount(count: number): string {
  if (count >= 1000000) {
    return `${(count / 1000000).toFixed(1)}M`;
  } else if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}K`;
  }
  return count.toString();
}
