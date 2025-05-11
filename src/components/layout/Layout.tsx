
import React from "react";
import { Header } from "@/components/layout/Header";
import { AppSidebar } from "@/components/layout/Sidebar";
import { SidebarProvider } from "@/components/ui/sidebar";

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <SidebarProvider>
      <div className="min-h-screen flex flex-col w-full">
        <div className="flex flex-1 w-full">
          {/* Sidebar - full height */}
          <AppSidebar />
          
          {/* Main content area with header and content */}
          <div className="flex flex-col flex-1">
            <Header />
            <main className="flex-1 overflow-y-auto bg-background p-4 md:p-6">
              <div className="max-w-screen-2xl mx-auto w-full">
                {children}
              </div>
            </main>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
}
