
import { useIsMobile } from "@/hooks/use-mobile";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useState, useEffect } from "react";
import { SearchBar } from "./SearchBar";
import { SearchDialog } from "./SearchDialog";
import { Bell, User } from "lucide-react";
import { HeaderQuickActions } from "./HeaderQuickActions";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";

export function Header() {
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);
  const { signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate("/auth");
  };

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
    <header className="border-b bg-background/80 backdrop-blur-md sticky top-0 z-40">
      <div className="flex h-14 sm:h-16 items-center px-4 max-w-screen-2xl mx-auto w-full">
        {/* Left section with mobile sidebar trigger */}
        <div className="flex-shrink-0 md:w-[16rem] w-12 flex justify-center md:justify-start">
          {isMobile && <SidebarTrigger />}
          {!isMobile && <div className="hidden md:block text-lg font-bold">INTELLIC</div>}
        </div>
        
        {/* Center section with search - now properly spaced */}
        <div className="flex-1 flex justify-center max-w-xl mx-auto">
          <div className="w-full px-2 md:px-4">
            <SearchBar onOpenSearchDialog={() => setOpen(true)} />
          </div>
        </div>
        
        {/* Right section with quick actions, notifications and profile */}
        <div className="flex items-center gap-2 ml-2 md:w-[16rem] justify-end">
          {/* Add any quick actions */}
          <HeaderQuickActions />
          
          {/* Notification Bell */}
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 relative"
            aria-label="Notifications"
          >
            <Bell className="h-5 w-5" />
            <span className="absolute top-1 right-1.5 flex h-2 w-2 rounded-full bg-red-500"></span>
          </Button>
          
          {/* User Profile Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9 rounded-full bg-muted"
                aria-label="User menu"
              >
                <User className="h-5 w-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <div className="flex items-center justify-start gap-2 p-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted">
                  <User className="h-4 w-4" />
                </div>
                <div className="flex flex-col space-y-0.5">
                  <p className="text-sm font-medium">Admin User</p>
                  <p className="text-xs text-muted-foreground">admin@intellic.com</p>
                </div>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <a href="/profile" className="cursor-pointer">Profile</a>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <a href="/settings" className="cursor-pointer">Settings</a>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer">
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      
      {/* Search dialog */}
      <SearchDialog open={open} onOpenChange={setOpen} />
    </header>
  );
}
