
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FilterX } from "lucide-react";

interface ActiveFiltersProps {
  activeFilters: Record<string, any>;
  onClearFilters: () => void;
}

export function ActiveFilters({ activeFilters, onClearFilters }: ActiveFiltersProps) {
  const activeFilterCount = Object.keys(activeFilters).length;
  
  if (activeFilterCount === 0) return null;
  
  return (
    <div className="flex items-center gap-2 mt-2">
      <span className="text-sm text-muted-foreground">Active filters:</span>
      {activeFilters.gender?.map((gender: string) => (
        <Badge key={gender} variant="secondary">
          Gender: {gender.charAt(0).toUpperCase() + gender.slice(1)}
        </Badge>
      ))}
      {(activeFilters.ageRange && 
        (activeFilters.ageRange[0] !== 0 || activeFilters.ageRange[1] !== 100)) && (
        <Badge variant="secondary">
          Age: {activeFilters.ageRange[0]}-{activeFilters.ageRange[1]}
        </Badge>
      )}
      {activeFilters.mrn && (
        <Badge variant="secondary">
          MRN: {activeFilters.mrn}
        </Badge>
      )}
      {activeFilters.conditions?.length > 0 && (
        <Badge variant="secondary">
          Conditions: {activeFilters.conditions.length}
        </Badge>
      )}
      <Button 
        variant="ghost" 
        size="sm" 
        className="h-6 px-2"
        onClick={onClearFilters}
      >
        <FilterX className="h-3 w-3 mr-1" />
        Clear all
      </Button>
    </div>
  );
}
