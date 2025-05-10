
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Button } from "@/components/ui/button";
import { Search, UserCircle } from "lucide-react";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";

interface SearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SearchDialog({ open, onOpenChange }: SearchDialogProps) {
  const navigate = useNavigate();
  const [searchResults, setSearchResults] = useState<any[]>([]);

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
    onOpenChange(false);
    navigate(`/patient/${patientId}`);
  };

  const handleViewSearchResults = (query: string) => {
    if (!query) return;
    navigate(`/search?q=${encodeURIComponent(query)}`);
    onOpenChange(false);
  };

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput 
        placeholder="Search patients, notes, and records..." 
        onValueChange={handleSearch}
      />
      <CommandList>
        <CommandEmpty>
          <div className="py-3 text-center">
            <p>No results found.</p>
            <Button 
              variant="link" 
              className="mt-2"
              onClick={() => handleViewSearchResults((document.querySelector('[cmdk-input]') as HTMLInputElement)?.value)}
            >
              View all search results
            </Button>
          </div>
        </CommandEmpty>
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
        <div className="py-2 px-2">
          <Button
            variant="outline"
            className="w-full justify-center"
            onClick={() => handleViewSearchResults((document.querySelector('[cmdk-input]') as HTMLInputElement)?.value)}
          >
            <Search className="mr-2 h-4 w-4" />
            View all search results
          </Button>
        </div>
      </CommandList>
    </CommandDialog>
  );
}
