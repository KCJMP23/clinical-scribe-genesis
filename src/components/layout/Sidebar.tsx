
import React from "react";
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
    <Sidebar className="min-h-screen border-r shadow-sm bg-[#1A1F2C] z-30">
      <SidebarHeaderContent />
      <SidebarContent className="px-2">
        <MainNavigation />
        <div className="h-2"></div>
        <QuickActions />
        <div className="h-2"></div>
        <RecentNotes />
      </SidebarContent>
      <SidebarFooterContent />
    </Sidebar>
  );
}
