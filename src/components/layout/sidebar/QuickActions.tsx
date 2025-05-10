
import { Search, PlusCircle } from "lucide-react";
import { Link } from "react-router-dom";
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar";

export function QuickActions() {
  return (
    <SidebarGroup>
      <SidebarGroupLabel className="text-white font-medium">Quick Actions</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild className="hover:bg-white/10">
              <Link to="/patients/search" className="flex items-center gap-3 text-white hover:text-white">
                <Search className="h-5 w-5 text-brand-bright-blue" />
                <span>Search Patients</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton asChild className="hover:bg-white/10">
              <Link to="/patients/new" className="flex items-center gap-3 text-white hover:text-white">
                <PlusCircle className="h-5 w-5 text-brand-bright-blue" />
                <span>Add New Patient</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
