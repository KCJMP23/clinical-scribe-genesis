
import { useIsMobile } from "@/hooks/use-mobile";
import { Button } from "@/components/ui/button";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Search, UserCircle, Terminal } from "lucide-react";
import { useNavigate, Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { CliDialog } from "./CliDialog";
import { 
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function Header() {
  const isMobile = useIsMobile();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [searchResults, setSearchResults] = useState<any[]>([]);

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

  const handleSearch = async (query: string) => {
    if (!query) {
      setSearchResults([]);
      return;
    }

    try {
      const { data: patients } = await supabase
        .from("patients")
        .select("id, first_name, last_name, mrn")
        .or(`first_name.ilike.%${query}%,last_name.ilike.%${query}%,mrn.ilike.%${query}%`)
        .limit(5);

      if (patients) {
        setSearchResults(patients);
      }
    } catch (error) {
      console.error("Error searching patients:", error);
    }
  };

  const handleSelectPatient = (patientId: string) => {
    setOpen(false);
    navigate(`/patient/${patientId}`);
  };

  return (
    <header className="border-b bg-background/80 backdrop-blur-md sticky top-0 z-10">
      <div className="flex h-14 sm:h-16 items-center px-4">
        {/* Left section with mobile sidebar trigger */}
        <div className="flex-shrink-0">
          {isMobile && <SidebarTrigger />}
        </div>
        
        {/* Center section with search */}
        <div className="flex-1 flex justify-center px-4">
          <div className="w-full max-w-md">
            <Button 
              variant="outline" 
              className="w-full justify-between text-muted-foreground text-sm px-3 h-9"
              onClick={() => setOpen(true)}
            >
              <div className="flex items-center gap-2">
                <Search size={16} />
                <span>Search patients...</span>
              </div>
              <kbd className="hidden sm:inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
                <span className="text-xs">⌘</span>K
              </kbd>
            </Button>
          </div>
        </div>
        
        {/* Right section with actions */}
        <div className="flex-shrink-0">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div>
                  <CliDialog />
                </div>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                <p>Healthcare API CLI</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>
      
      {/* Search dialog */}
      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput 
          placeholder="Search patients by name or MRN..." 
          onValueChange={handleSearch}
        />
        <CommandList>
          <CommandEmpty>No patients found.</CommandEmpty>
          <CommandGroup heading="Patients">
            {searchResults.map((patient) => (
              <CommandItem
                key={patient.id}
                onSelect={() => handleSelectPatient(patient.id)}
              >
                <UserCircle className="mr-2 h-4 w-4" />
                <span>{patient.first_name} {patient.last_name}</span>
                <span className="ml-2 text-xs text-muted-foreground">
                  {patient.mrn}
                </span>
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </header>
  );
}
