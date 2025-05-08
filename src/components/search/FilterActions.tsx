
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SaveFilterForm } from "./filters/SaveFilterForm";

interface FilterActionsProps {
  onApply: () => void;
  onSaveClick: () => void;
  showSaveDialog: boolean;
  filterName: string;
  onFilterNameChange: (name: string) => void;
  onSaveFilter: () => void;
  canSaveFilters: boolean;
}

export function FilterActions({
  onApply,
  onSaveClick,
  showSaveDialog,
  filterName,
  onFilterNameChange,
  onSaveFilter,
  canSaveFilters
}: FilterActionsProps) {
  return (
    <div className="space-y-2 pt-2">
      <div className="flex space-x-2">
        <Button className="flex-1" onClick={onApply}>
          Apply Filters
        </Button>
        
        {canSaveFilters && (
          <Button 
            variant="outline" 
            size="icon"
            onClick={onSaveClick}
            title="Save filter"
          >
            <Save className="h-4 w-4" />
          </Button>
        )}
      </div>
      
      {showSaveDialog && (
        <SaveFilterForm 
          filterName={filterName}
          onFilterNameChange={onFilterNameChange}
          onSave={onSaveFilter}
        />
      )}
    </div>
  );
}
