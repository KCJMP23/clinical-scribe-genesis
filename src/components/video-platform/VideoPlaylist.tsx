
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useNavigate } from "react-router-dom";

interface VideoPlaylistProps {
  title: string;
  videos: any[];
}

export function VideoPlaylist({ title, videos }: VideoPlaylistProps) {
  const navigate = useNavigate();
  
  const handleVideoClick = (videoId: string) => {
    navigate(`/videos/${videoId}`);
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[350px] pr-4">
          <div className="space-y-4">
            {videos.map((video) => (
              <div 
                key={video.id}
                className="flex gap-3 cursor-pointer hover:bg-muted p-2 rounded-md transition-colors"
                onClick={() => handleVideoClick(video.id)}
              >
                <div className="relative flex-shrink-0">
                  <img 
                    src={video.thumbnail_url || "/placeholder.svg"}
                    alt={video.title}
                    className="w-32 h-20 object-cover rounded"
                  />
                  <div className="absolute bottom-1 right-1 bg-black/70 text-white text-xs px-1 rounded">
                    {formatDuration(video.duration_seconds)}
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium line-clamp-2">{video.title}</h4>
                  <p className="text-sm text-muted-foreground mt-1">{video.channels?.name}</p>
                  <div className="flex items-center text-xs text-muted-foreground mt-1 gap-2">
                    <span>{formatViewCount(video.view_count)} views</span>
                    {video.is_accredited && (
                      <span className="bg-primary/10 text-primary px-1.5 py-0.5 rounded text-[10px]">
                        Accredited
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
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

function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
}
