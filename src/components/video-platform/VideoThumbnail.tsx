
import { Badge } from "@/components/ui/badge";

interface VideoThumbnailProps {
  thumbnail: string;
  duration: number;
  accredited?: boolean;
}

export function VideoThumbnail({ thumbnail, duration, accredited }: VideoThumbnailProps) {
  const formatDuration = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="relative aspect-video">
      <img 
        src={thumbnail || "/placeholder.svg"} 
        alt="Video thumbnail" 
        className="w-full h-full object-cover"
      />
      <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-1 rounded">
        {formatDuration(duration)}
      </div>
      {accredited && (
        <Badge className="absolute top-2 left-2" variant="secondary">
          Accredited
        </Badge>
      )}
    </div>
  );
}
