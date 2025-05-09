
import { Card, CardContent } from "@/components/ui/card";
import { Video } from "./types";
import { VideoThumbnail } from "./VideoThumbnail";
import { useNavigate } from "react-router-dom";

interface VideoGridProps {
  videos: any[];
}

export function VideoGrid({ videos }: VideoGridProps) {
  const navigate = useNavigate();
  
  if (!videos || videos.length === 0) {
    return (
      <div className="text-center py-10">
        <p className="text-muted-foreground">No videos found</p>
      </div>
    );
  }

  const handleVideoClick = (videoId: string) => {
    navigate(`/videos/${videoId}`);
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {videos.map((video) => (
        <Card 
          key={video.id} 
          className="overflow-hidden cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => handleVideoClick(video.id)}
        >
          <VideoThumbnail 
            thumbnail={video.thumbnail_url} 
            duration={video.duration_seconds}
            accredited={video.is_accredited}
          />
          <CardContent className="p-3">
            <h3 className="font-medium line-clamp-2 mb-1">{video.title}</h3>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                {video.channels?.name || "Unknown Channel"}
              </span>
              <span className="text-xs text-muted-foreground">
                {formatViewCount(video.view_count)}
              </span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function formatViewCount(count: number): string {
  if (count >= 1000000) {
    return `${(count / 1000000).toFixed(1)}M views`;
  } else if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}K views`;
  }
  return `${count} views`;
}
