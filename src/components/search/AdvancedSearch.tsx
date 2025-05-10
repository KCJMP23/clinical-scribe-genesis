
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Filter } from "lucide-react";
import { AdvancedFilter } from "@/types/collaboration";
import { useAdvancedSearch } from "@/hooks/useAdvancedSearch";
import { FilterPopoverContent } from "./FilterPopoverContent";

interface AdvancedSearchProps {
  onSearch: (filters: any) => void;
  onSaveFilter?: (filter: Partial<AdvancedFilter>) => void;
  savedFilters?: AdvancedFilter[];
  onLoadFilter?: (filter: AdvancedFilter) => void;
  filterType: 'patient' | 'note' | 'job';
}

export function AdvancedSearch({
  onSearch,
  onSaveFilter,
  savedFilters = [],
  onLoadFilter,
  filterType
}: AdvancedSearchProps) {
  const {
    isFilterOpen,
    setIsFilterOpen,
    filterName,
    setFilterName,
    showSaveDialog,
    setShowSaveDialog,
    genderFilter,
    ageRange,
    setAgeRange,
    mrnFilter,
    setMrnFilter,
    conditionFilter,
    setConditionFilter,
    noteTypeFilter,
    noteDateRange,
    setNoteDateRange,
    noteAuthorFilter,
    setNoteAuthorFilter,
    jobStatusFilter,
    jobDateRange,
    setJobDateRange,
    handleSearch,
    handleSaveFilter,
    handleToggleGender,
    handleToggleNoteType,
    handleToggleJobStatus,
    handleLoadFilter
  } = useAdvancedSearch({
    onSearch,
    onSaveFilter,
    filterType
  });
  
  const handleFilterLoad = (filter: AdvancedFilter) => {
    handleLoadFilter(filter);
    if (onLoadFilter) {
      onLoadFilter(filter);
    }
  };

  return (
    <div className="flex flex-col space-y-2">
      <div className="flex space-x-2">
        <Popover open={isFilterOpen} onOpenChange={setIsFilterOpen}>
          <PopoverTrigger asChild>
            <Button variant="outline" className="flex items-center gap-2">
              <Filter className="h-4 w-4" />
              Advanced Filters
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80 p-0" align="start">
            <FilterPopoverContent
              filterType={filterType}
              genderFilter={genderFilter}
              ageRange={ageRange}
              mrnFilter={mrnFilter}
              conditionFilter={conditionFilter}
              noteTypeFilter={noteTypeFilter}
              noteDateRange={noteDateRange}
              noteAuthorFilter={noteAuthorFilter}
              jobStatusFilter={jobStatusFilter}
              jobDateRange={jobDateRange}
              showSaveDialog={showSaveDialog}
              filterName={filterName}
              savedFilters={savedFilters}
              onGenderChange={handleToggleGender}
              onAgeRangeChange={setAgeRange}
              onMrnChange={setMrnFilter}
              onConditionChange={(condition, checked) => {
                if (checked) {
                  setConditionFilter([...conditionFilter, condition]);
                } else {
                  setConditionFilter(conditionFilter.filter(c => c !== condition));
                }
              }}
              onNoteTypeChange={handleToggleNoteType}
              onDateRangeChange={setNoteDateRange}
              onAuthorChange={setNoteAuthorFilter}
              onJobStatusChange={handleToggleJobStatus}
              onJobDateRangeChange={setJobDateRange}
              onApplyFilters={handleSearch}
              onSaveClick={() => setShowSaveDialog(!showSaveDialog)}
              onFilterNameChange={setFilterName}
              onSaveFilter={handleSaveFilter}
              canSaveFilters={!!onSaveFilter}
              onLoadFilter={handleFilterLoad}
            />
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
}
