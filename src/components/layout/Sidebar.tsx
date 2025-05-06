
import {
  Sidebar,
  SidebarContent,
} from "@/components/ui/sidebar";
import { MainNavigation } from "./sidebar/MainNavigation";
import { QuickActions } from "./sidebar/QuickActions";
import { RecentNotes } from "./sidebar/RecentNotes";
import { SidebarHeaderContent } from "./sidebar/SidebarHeader";
import { SidebarFooterContent } from "./sidebar/SidebarFooter";

export function AppSidebar() {
  return (
    <Sidebar className="border-r">
      <SidebarHeaderContent />
      <SidebarContent>
        <MainNavigation />
        <QuickActions />
        <RecentNotes />
      </SidebarContent>
      <SidebarFooterContent />
    </Sidebar>
  );
}
