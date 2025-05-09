
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, FilterX } from "lucide-react";
import { AdvancedSearch } from "@/components/search/AdvancedSearch";
import { AdvancedFilter } from "@/types/collaboration";

interface PatientSearchProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  onAdvancedSearch: (filters: any) => void;
  onClearSearch: () => void;
  onSaveFilter: (filter: Partial<AdvancedFilter>) => void;
  savedFilters: AdvancedFilter[];
  onNavigateToNewPatient: () => void;
}

export function PatientSearch({
  searchTerm,
  onSearchChange,
  onAdvancedSearch,
  onClearSearch,
  onSaveFilter,
  savedFilters,
  onNavigateToNewPatient
}: PatientSearchProps) {
  return (
    <div className="flex flex-col sm:flex-row gap-3">
      <div className="relative">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search patients..."
          className="pl-8 w-full md:w-[240px]"
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
        />
        {searchTerm && (
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-1 top-1.5 h-6 w-6"
            onClick={onClearSearch}
          >
            <FilterX className="h-4 w-4" />
          </Button>
        )}
      </div>
      <div className="flex gap-2">
        <AdvancedSearch 
          onSearch={onAdvancedSearch}
          onSaveFilter={onSaveFilter}
          savedFilters={savedFilters}
          filterType="patient"
        />
        <Button onClick={onNavigateToNewPatient}>
          <PlusCircle className="mr-1.5 h-4 w-4" />
          Add New Patient
        </Button>
      </div>
    </div>
  );
}

import { PlusCircle } from "lucide-react";
