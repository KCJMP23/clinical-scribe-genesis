
import { Share } from "lucide-react";
import { AdvancedFilter } from "@/types/collaboration";

interface SavedFiltersListProps {
  filters: AdvancedFilter[];
  onLoadFilter: (filter: AdvancedFilter) => void;
}

export function SavedFiltersList({ filters, onLoadFilter }: SavedFiltersListProps) {
  if (filters.length === 0) return null;
  
  return (
    <div className="space-y-2 border-t pt-4 mt-2">
      <h4 className="text-sm font-medium">Saved Filters</h4>
      <div className="space-y-1">
        {filters.map((filter) => (
          <div 
            key={filter.id} 
            className="flex items-center justify-between rounded-md px-2 py-1 text-sm hover:bg-muted cursor-pointer"
            onClick={() => onLoadFilter(filter)}
          >
            <span>{filter.name}</span>
            <Share className="h-3 w-3 text-muted-foreground" />
          </div>
        ))}
      </div>
    </div>
  );
}
