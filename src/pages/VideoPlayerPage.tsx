
import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { VideoPlayer } from "@/components/video-platform/VideoPlayer";
import { supabase } from "@/integrations/supabase/client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { VideoGrid } from "@/components/video-platform/VideoGrid";
import { Skeleton } from "@/components/ui/skeleton";

export default function VideoPlayerPage() {
  const { videoId } = useParams<{ videoId: string }>();
  const [relatedVideos, setRelatedVideos] = useState<any[]>([]);
  const [categoryVideos, setCategoryVideos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentVideoDetails, setCurrentVideoDetails] = useState<any>(null);

  useEffect(() => {
    if (videoId) {
      fetchVideoDetails();
    }
  }, [videoId]);

  const fetchVideoDetails = async () => {
    try {
      setLoading(true);
      
      // Fetch current video details
      const { data: videoDetails, error: videoError } = await supabase
        .from("videos")
        .select("*")
        .eq("id", videoId)
        .single();
      
      if (videoError) throw videoError;
      setCurrentVideoDetails(videoDetails);
      
      // Fetch related videos (same category)
      const { data: categoryData, error: categoryError } = await supabase
        .from("videos")
        .select("*, video_categories(*), channels(*)")
        .eq("video_category_id", videoDetails.video_category_id)
        .neq("id", videoId)
        .limit(8);
      
      if (categoryError) throw categoryError;
      setCategoryVideos(categoryData || []);
      
      // Fetch other videos (different category)
      const { data: otherData, error: otherError } = await supabase
        .from("videos")
        .select("*, video_categories(*), channels(*)")
        .neq("video_category_id", videoDetails.video_category_id)
        .neq("id", videoId)
        .limit(12);
      
      if (otherError) throw otherError;
      setRelatedVideos(otherData || []);
    } catch (error) {
      console.error("Error fetching video details:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {videoId && <VideoPlayer videoId={videoId} />}
        </div>
        
        <div className="space-y-6">
          <h2 className="text-xl font-bold">Recommended Videos</h2>
          
          {loading ? (
            <div className="space-y-4">
              {Array(3).fill(0).map((_, index) => (
                <div key={index} className="flex gap-2">
                  <Skeleton className="h-20 w-32" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-40" />
                    <Skeleton className="h-3 w-20" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <Tabs defaultValue="related">
              <TabsList className="w-full">
                <TabsTrigger value="related" className="flex-1">Related</TabsTrigger>
                <TabsTrigger value="same-category" className="flex-1">
                  {currentVideoDetails?.video_categories?.name || "Same Category"}
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="related" className="pt-4">
                <div className="grid grid-cols-1 gap-4">
                  {relatedVideos.slice(0, 6).map((video) => (
                    <div key={video.id} className="flex gap-3 cursor-pointer hover:bg-muted p-2 rounded-md transition-colors">
                      <div className="relative flex-shrink-0">
                        <img 
                          src={video.thumbnail_url || "/placeholder.svg"}
                          alt={video.title}
                          className="w-32 h-20 object-cover rounded"
                        />
                      </div>
                      <div>
                        <h4 className="font-medium line-clamp-2">{video.title}</h4>
                        <p className="text-xs text-muted-foreground mt-1">{video.channels?.name}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </TabsContent>
              
              <TabsContent value="same-category" className="pt-4">
                <div className="grid grid-cols-1 gap-4">
                  {categoryVideos.map((video) => (
                    <div key={video.id} className="flex gap-3 cursor-pointer hover:bg-muted p-2 rounded-md transition-colors">
                      <div className="relative flex-shrink-0">
                        <img 
                          src={video.thumbnail_url || "/placeholder.svg"}
                          alt={video.title}
                          className="w-32 h-20 object-cover rounded"
                        />
                      </div>
                      <div>
                        <h4 className="font-medium line-clamp-2">{video.title}</h4>
                        <p className="text-xs text-muted-foreground mt-1">{video.channels?.name}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          )}
        </div>
      </div>
    </div>
  );
}
