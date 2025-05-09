
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SearchAccordion } from "./SearchAccordion";
import { FilterActions } from "./FilterActions";
import { SavedFiltersList } from "./filters/SavedFiltersList";
import { PatientFilters } from "./filters/PatientFilters";
import { NoteFilters } from "./filters/NoteFilters";
import { JobFilters } from "./filters/JobFilters";
import { AdvancedFilter } from "@/types/collaboration";

interface FilterPopoverContentProps {
  filterType: 'patient' | 'note' | 'job';
  genderFilter: string[];
  ageRange: [number, number];
  mrnFilter: string;
  conditionFilter: string[];
  noteTypeFilter: string[];
  noteDateRange: [Date | undefined, Date | undefined];
  noteAuthorFilter: string;
  jobStatusFilter: string[];
  jobDateRange: [Date | undefined, Date | undefined];
  showSaveDialog: boolean;
  filterName: string;
  savedFilters: AdvancedFilter[];
  onGenderChange: (gender: string) => void;
  onAgeRangeChange: (range: [number, number]) => void;
  onMrnChange: (mrn: string) => void;
  onConditionChange: (condition: string, checked: boolean) => void;
  onNoteTypeChange: (type: string) => void;
  onDateRangeChange: (range: [Date | undefined, Date | undefined]) => void;
  onAuthorChange: (author: string) => void;
  onJobStatusChange: (status: string) => void;
  onJobDateRangeChange: (range: [Date | undefined, Date | undefined]) => void;
  onApplyFilters: () => void;
  onSaveClick: () => void;
  onFilterNameChange: (name: string) => void;
  onSaveFilter: () => void;
  canSaveFilters: boolean;
  onLoadFilter: (filter: AdvancedFilter) => void;
}

export function FilterPopoverContent({
  filterType,
  genderFilter,
  ageRange,
  mrnFilter,
  conditionFilter,
  noteTypeFilter,
  noteDateRange,
  noteAuthorFilter,
  jobStatusFilter,
  jobDateRange,
  showSaveDialog,
  filterName,
  savedFilters,
  onGenderChange,
  onAgeRangeChange,
  onMrnChange,
  onConditionChange,
  onNoteTypeChange,
  onDateRangeChange,
  onAuthorChange,
  onJobStatusChange,
  onJobDateRangeChange,
  onApplyFilters,
  onSaveClick,
  onFilterNameChange,
  onSaveFilter,
  canSaveFilters,
  onLoadFilter
}: FilterPopoverContentProps) {
  return (
    <Card className="border-0 shadow-none">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">Advanced Filters</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 max-h-[70vh] overflow-y-auto">
        <SearchAccordion 
          defaultValue={[filterType]} 
          filterType={filterType}
          patientContent={
            filterType === 'patient' ? (
              <PatientFilters
                genderFilter={genderFilter}
                ageRange={ageRange}
                mrnFilter={mrnFilter}
                conditionFilter={conditionFilter}
                onGenderChange={onGenderChange}
                onAgeRangeChange={onAgeRangeChange}
                onMrnChange={onMrnChange}
                onConditionChange={onConditionChange}
              />
            ) : undefined
          }
          noteContent={
            filterType === 'note' ? (
              <NoteFilters
                noteTypeFilter={noteTypeFilter}
                noteDateRange={noteDateRange}
                noteAuthorFilter={noteAuthorFilter}
                onNoteTypeChange={onNoteTypeChange}
                onDateRangeChange={onDateRangeChange}
                onAuthorChange={onAuthorChange}
              />
            ) : undefined
          }
          jobContent={
            filterType === 'job' ? (
              <JobFilters
                jobStatusFilter={jobStatusFilter}
                jobDateRange={jobDateRange}
                onJobStatusChange={onJobStatusChange}
                onDateRangeChange={onJobDateRangeChange}
              />
            ) : undefined
          }
        />
        
        <FilterActions
          onApply={onApplyFilters}
          onSaveClick={onSaveClick}
          showSaveDialog={showSaveDialog}
          filterName={filterName}
          onFilterNameChange={onFilterNameChange}
          onSaveFilter={onSaveFilter}
          canSaveFilters={canSaveFilters}
        />
        
        <SavedFiltersList 
          filters={savedFilters}
          onLoadFilter={onLoadFilter}
        />
      </CardContent>
    </Card>
  );
}
