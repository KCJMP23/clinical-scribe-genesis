
import { ReactNode } from "react";
import { Header } from "./Header";
import { AppSidebar } from "./Sidebar";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full flex-col md:flex-row bg-slate-50/50 dark:bg-slate-900/50">
        <AppSidebar />
        <div className="flex-1 flex flex-col w-full">
          <Header />
          <SidebarInset className="flex-1">
            <main className="flex-1 overflow-auto p-4 md:p-6 animate-fade-in">
              <div className="mx-auto container">
                {children}
              </div>
            </main>
          </SidebarInset>
        </div>
      </div>
    </SidebarProvider>
  );
}
