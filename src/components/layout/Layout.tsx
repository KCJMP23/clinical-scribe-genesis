
import React from "react";
import { Header } from "@/components/layout/Header";
import { AppSidebar } from "@/components/layout/Sidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
import { BrowserRouter as Router } from "react-router-dom";

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <SidebarProvider>
      <Router>
        <div className="min-h-screen flex flex-col w-full">
          <Header />
          <div className="flex flex-1 w-full">
            <AppSidebar />
            <main className="flex-1 overflow-y-auto bg-background p-4 md:p-6">
              <div className="max-w-7xl mx-auto">
                {children}
              </div>
            </main>
          </div>
        </div>
      </Router>
    </SidebarProvider>
  );
}
