
import { useRecentNotes } from "@/hooks/useRecentNotes";
import { Button } from "@/components/ui/button";
import { FileText, FileEdit } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

export function RecentNotes() {
  const { recentNotes, loading } = useRecentNotes(5);

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'MMM d');
    } catch (e) {
      return dateString;
    }
  };

  if (loading) {
    return (
      <div className="space-y-2">
        <h2 className="text-xs font-medium text-white/80">Recent Notes</h2>
        <div className="space-y-1.5">
          {Array(3).fill(null).map((_, i) => (
            <div key={i} className="h-8 bg-white/10 rounded-md animate-pulse"></div>
          ))}
        </div>
      </div>
    );
  }

  if (recentNotes.length === 0) {
    return (
      <div className="space-y-2">
        <h2 className="text-xs font-medium text-white/80">Recent Notes</h2>
        <p className="text-xs text-white/60">No recent notes found.</p>
        <Button asChild variant="ghost" size="sm" className="w-full justify-start text-white hover:text-white hover:bg-white/10">
          <Link to="/note-generation">
            <FileEdit className="mr-2 h-4 w-4" />
            Create a note
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <h2 className="text-xs font-medium text-white/80">Recent Notes</h2>
      <div className="space-y-1">
        {recentNotes.map((note) => (
          <Button
            key={note.id}
            asChild
            variant="ghost"
            size="sm"
            className="w-full justify-start text-xs text-white hover:text-white hover:bg-white/10"
          >
            <Link to={`/patients/${note.patient_id}`}>
              <FileText className="mr-2 h-4 w-4" />
              <span className="truncate flex-1 text-left">
                {note.patient_name ? note.patient_name : "Patient"} - {note.type}
              </span>
              <span className={cn("ml-auto text-[10px]", 
                "text-white/60"
              )}>
                {formatDate(note.created_at)}
              </span>
            </Link>
          </Button>
        ))}
      </div>
      <Button asChild variant="ghost" size="sm" className="w-full justify-start text-white hover:text-white hover:bg-white/10">
        <Link to="/db-seed">
          <FileEdit className="mr-2 h-4 w-4" />
          Seed Sample Data
        </Link>
      </Button>
    </div>
  );
}
