
import { Button } from "@/components/ui/button";
import { Play } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface FeaturedVideoProps {
  video: any;
}

export function FeaturedVideo({ video }: FeaturedVideoProps) {
  const navigate = useNavigate();

  const handlePlay = () => {
    navigate(`/videos/${video.id}`);
  };

  return (
    <div className="relative rounded-xl overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent z-10" />
      <img
        src={video.thumbnail_url}
        alt={video.title}
        className="w-full h-[400px] object-cover"
      />
      <div className="absolute bottom-0 left-0 right-0 p-6 z-20 text-white">
        <h2 className="text-2xl md:text-3xl font-bold mb-2">{video.title}</h2>
        <p className="text-sm md:text-base mb-4 line-clamp-2">{video.description}</p>
        <div className="flex items-center gap-4">
          <Button className="gap-2" onClick={handlePlay}>
            <Play className="h-4 w-4" /> Play Now
          </Button>
          <div className="text-sm">
            <span className="opacity-80">{video.channels?.name}</span>
            <span className="mx-2">•</span>
            <span className="opacity-80">{formatViewCount(video.view_count)} views</span>
          </div>
        </div>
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
