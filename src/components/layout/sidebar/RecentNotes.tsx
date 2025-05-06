
import { Clock, FileText } from "lucide-react";
import { Link } from "react-router-dom";
import { format } from "date-fns";
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar";
import { useRecentNotes } from "@/hooks/useRecentNotes";
import { ScrollArea } from "@/components/ui/scroll-area";

export function RecentNotes() {
  const { recentNotes, loading } = useRecentNotes();

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'MMM d, yyyy');
    } catch (e) {
      return dateString;
    }
  };

  return (
    <SidebarGroup>
      <SidebarGroupLabel>Recent Notes</SidebarGroupLabel>
      <SidebarGroupContent>
        <ScrollArea className="max-h-[300px]">
          <SidebarMenu>
            {loading ? (
              <div className="px-3 py-2 text-sm text-muted-foreground">
                Loading recent notes...
              </div>
            ) : recentNotes.length > 0 ? (
              recentNotes.map((note) => (
                <SidebarMenuItem key={note.id}>
                  <SidebarMenuButton asChild>
                    <Link to={`/patients/${note.patient_id}`} className="flex flex-col gap-1 py-2">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-primary shrink-0" />
                        <span className="truncate">{note.title}</span>
                      </div>
                      <div className="flex flex-col xs:flex-row xs:justify-between xs:items-center text-xs text-muted-foreground pl-6">
                        <span className="truncate">{note.patient_name}</span>
                        <span className="text-right xs:text-left">{formatDate(note.created_at)}</span>
                      </div>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))
            ) : (
              <div className="px-3 py-2 text-sm text-muted-foreground">
                No recent notes
              </div>
            )}
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <Link to="/history" className="flex items-center gap-3 mt-2 text-primary">
                  <Clock className="h-4 w-4" />
                  <span>View all notes</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </ScrollArea>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
