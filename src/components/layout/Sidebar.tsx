
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { 
  LayoutDashboard, 
  FileText, 
  History, 
  Settings, 
  User, 
  LogOut, 
  Users, 
  Search,
  PlusCircle,
  ClipboardList,
  Clock
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";

interface RecentNote {
  id: string;
  title: string;
  type: string;
  created_at: string;
  patient_id: string; // Added this property to fix the TypeScript error
  patient_name?: string;
}

export function AppSidebar() {
  const location = useLocation();
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const [recentNotes, setRecentNotes] = useState<RecentNote[]>([]);
  const [loading, setLoading] = useState(false);
  
  const handleSignOut = async () => {
    await signOut();
    navigate("/auth");
  };
  
  const isActive = (path: string) => {
    return location.pathname === path;
  };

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
    <Sidebar className="border-r">
      <SidebarHeader className="h-16">
        <div className="flex h-full items-center px-4">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center">
              <span className="font-bold text-primary-foreground">IC</span>
            </div>
            <span className="font-semibold text-lg">INTELLIC</span>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Main</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={isActive("/")}>
                  <Link to="/" className="flex items-center gap-3">
                    <LayoutDashboard className="h-5 w-5" />
                    <span>Dashboard</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={isActive("/generate")}>
                  <Link to="/generate" className="flex items-center gap-3">
                    <FileText className="h-5 w-5" />
                    <span>Generate</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={isActive("/patients")}>
                  <Link to="/patients" className="flex items-center gap-3">
                    <Users className="h-5 w-5" />
                    <span>Patients</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={isActive("/history")}>
                  <Link to="/history" className="flex items-center gap-3">
                    <History className="h-5 w-5" />
                    <span>History</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={isActive("/settings")}>
                  <Link to="/settings" className="flex items-center gap-3">
                    <Settings className="h-5 w-5" />
                    <span>Settings</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        
        <SidebarGroup>
          <SidebarGroupLabel>Quick Actions</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <Link to="/patients/search" className="flex items-center gap-3">
                    <Search className="h-5 w-5 text-primary" />
                    <span>Search Patients</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <Link to="/patients/new" className="flex items-center gap-3">
                    <PlusCircle className="h-5 w-5 text-primary" />
                    <span>Add New Patient</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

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
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild isActive={isActive("/profile")}>
              <Link to="/profile" className="flex items-center gap-3">
                <User className="h-5 w-5" />
                <span>Profile</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={handleSignOut}>
              <div className="flex items-center gap-3">
                <LogOut className="h-5 w-5" />
                <span>Sign out</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
