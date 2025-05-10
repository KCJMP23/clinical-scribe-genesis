
import { useIsMobile } from "@/hooks/use-mobile";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useState, useEffect } from "react";
import { SearchBar } from "./SearchBar";
import { SearchDialog } from "./SearchDialog";
import { HeaderQuickActions } from "./HeaderQuickActions";

export function Header() {
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <header className="border-b bg-background/80 backdrop-blur-md sticky top-0 z-10">
      <div className="flex h-14 sm:h-16 items-center px-4 max-w-screen-2xl mx-auto w-full">
        {/* Left section with mobile sidebar trigger */}
        <div className="flex-shrink-0">
          {isMobile && <SidebarTrigger />}
        </div>
        
        {/* Center section with search - adjusted for better centering */}
        <div className="flex-1 flex justify-center max-w-xl mx-auto">
          <div className="w-full">
            <SearchBar onOpenSearchDialog={() => setOpen(true)} />
          </div>
        </div>
        
        {/* Right section with quick actions */}
        <HeaderQuickActions />
      </div>
      
      {/* Search dialog */}
      <SearchDialog open={open} onOpenChange={setOpen} />
    </header>
  );
}
