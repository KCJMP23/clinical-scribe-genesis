
import { useState, useEffect } from "react";
import { Clock, FileText } from "lucide-react";
import { Link } from "react-router-dom";
import { format } from "date-fns";
import { supabase } from "@/integrations/supabase/client";
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar";

interface RecentNote {
  id: string;
  title: string;
  type: string;
  created_at: string;
  patient_id: string;
  patient_name?: string;
}

export function RecentNotes() {
  const [recentNotes, setRecentNotes] = useState<RecentNote[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchRecentNotes = async () => {
      setLoading(true);
      try {
        // Fetch the 5 most recent notes
        const { data: notes, error } = await supabase
          .from('medical_notes')
          .select('id, title, type, created_at, patient_id')
          .order('created_at', { ascending: false })
          .limit(5);
        
        if (error) {
          throw error;
        }

        // For each note, get the patient's name
        if (notes && notes.length > 0) {
          const notesWithPatients = await Promise.all(
            notes.map(async (note) => {
              const { data: patient } = await supabase
                .from('patients')
                .select('first_name, last_name')
                .eq('id', note.patient_id)
                .single();
              
              return {
                ...note,
                patient_name: patient ? `${patient.first_name} ${patient.last_name}` : 'Unknown Patient'
              };
            })
          );
          
          setRecentNotes(notesWithPatients);
        }
      } catch (error) {
        console.error('Error fetching recent notes:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchRecentNotes();
    
    // Set up real-time subscription for new notes
    const channel = supabase
      .channel('medical_notes_changes')
      .on('postgres_changes', 
        { 
          event: '*', 
          schema: 'public', 
          table: 'medical_notes' 
        }, 
        () => {
          fetchRecentNotes();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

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
                    <div className="flex justify-between items-center text-xs text-muted-foreground pl-6">
                      <span>{note.patient_name}</span>
                      <span>{formatDate(note.created_at)}</span>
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
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
