
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Filter } from "lucide-react";
import { AdvancedFilter } from "@/types/collaboration";
import { PatientFilters } from "./filters/PatientFilters";
import { NoteFilters } from "./filters/NoteFilters";
import { JobFilters } from "./filters/JobFilters";
import { SavedFiltersList } from "./filters/SavedFiltersList";
import { SearchAccordion } from "./SearchAccordion";
import { FilterActions } from "./FilterActions";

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
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filterName, setFilterName] = useState("");
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  
  // Patient filters
  const [genderFilter, setGenderFilter] = useState<string[]>([]);
  const [ageRange, setAgeRange] = useState<[number, number]>([0, 100]);
  const [mrnFilter, setMrnFilter] = useState("");
  const [conditionFilter, setConditionFilter] = useState<string[]>([]);
  
  // Note filters
  const [noteTypeFilter, setNoteTypeFilter] = useState<string[]>([]);
  const [noteDateRange, setNoteDateRange] = useState<[Date | undefined, Date | undefined]>([undefined, undefined]);
  const [noteAuthorFilter, setNoteAuthorFilter] = useState("");
  
  // Job filters
  const [jobStatusFilter, setJobStatusFilter] = useState<string[]>([]);
  const [jobDateRange, setJobDateRange] = useState<[Date | undefined, Date | undefined]>([undefined, undefined]);
  
  const handleSearch = () => {
    const filters: any = {};
    
    if (filterType === 'patient') {
      if (genderFilter.length > 0) filters.gender = genderFilter;
      if (ageRange[0] !== 0 || ageRange[1] !== 100) filters.ageRange = ageRange;
      if (mrnFilter) filters.mrn = mrnFilter;
      if (conditionFilter.length > 0) filters.conditions = conditionFilter;
    }
    
    if (filterType === 'note') {
      if (noteTypeFilter.length > 0) filters.types = noteTypeFilter;
      if (noteDateRange[0] || noteDateRange[1]) {
        filters.dateRange = [
          noteDateRange[0] ? format(noteDateRange[0], 'yyyy-MM-dd') : undefined,
          noteDateRange[1] ? format(noteDateRange[1], 'yyyy-MM-dd') : undefined
        ];
      }
      if (noteAuthorFilter) filters.author = noteAuthorFilter;
    }
    
    if (filterType === 'job') {
      if (jobStatusFilter.length > 0) filters.status = jobStatusFilter;
      if (jobDateRange[0] || jobDateRange[1]) {
        filters.dateRange = [
          jobDateRange[0] ? format(jobDateRange[0], 'yyyy-MM-dd') : undefined,
          jobDateRange[1] ? format(jobDateRange[1], 'yyyy-MM-dd') : undefined
        ];
      }
    }
    
    onSearch(filters);
    setIsFilterOpen(false);
  };
  
  const handleSaveFilter = () => {
    if (!filterName.trim() || !onSaveFilter) return;
    
    const filter: Partial<AdvancedFilter> = {
      name: filterName,
    };
    
    if (filterType === 'patient') {
      filter.patientFilter = {
        gender: genderFilter.length > 0 ? genderFilter : undefined,
        ageRange: ageRange[0] !== 0 || ageRange[1] !== 100 ? ageRange : undefined,
        mrn: mrnFilter || undefined,
        conditions: conditionFilter.length > 0 ? conditionFilter : undefined
      };
    }
    
    if (filterType === 'note') {
      filter.noteFilter = {
        types: noteTypeFilter.length > 0 ? noteTypeFilter : undefined,
        dateRange: noteDateRange[0] || noteDateRange[1] ? [
          noteDateRange[0] ? format(noteDateRange[0], 'yyyy-MM-dd') : '',
          noteDateRange[1] ? format(noteDateRange[1], 'yyyy-MM-dd') : ''
        ] : undefined,
        author: noteAuthorFilter || undefined
      };
    }
    
    if (filterType === 'job') {
      filter.jobFilter = {
        status: jobStatusFilter.length > 0 ? jobStatusFilter : undefined,
        dateRange: jobDateRange[0] || jobDateRange[1] ? [
          jobDateRange[0] ? format(jobDateRange[0], 'yyyy-MM-dd') : '',
          jobDateRange[1] ? format(jobDateRange[1], 'yyyy-MM-dd') : ''
        ] : undefined
      };
    }
    
    onSaveFilter(filter);
    setFilterName("");
    setShowSaveDialog(false);
  };
  
  const handleLoadFilter = (filter: AdvancedFilter) => {
    // Reset all filters first
    setGenderFilter([]);
    setAgeRange([0, 100]);
    setMrnFilter("");
    setConditionFilter([]);
    setNoteTypeFilter([]);
    setNoteDateRange([undefined, undefined]);
    setNoteAuthorFilter("");
    setJobStatusFilter([]);
    setJobDateRange([undefined, undefined]);
    
    // Then apply selected filter
    if (filter.patientFilter) {
      if (filter.patientFilter.gender) setGenderFilter(filter.patientFilter.gender);
      if (filter.patientFilter.ageRange) setAgeRange(filter.patientFilter.ageRange);
      if (filter.patientFilter.mrn) setMrnFilter(filter.patientFilter.mrn);
      if (filter.patientFilter.conditions) setConditionFilter(filter.patientFilter.conditions);
    }
    
    if (filter.noteFilter) {
      if (filter.noteFilter.types) setNoteTypeFilter(filter.noteFilter.types);
      if (filter.noteFilter.dateRange) {
        setNoteDateRange([
          filter.noteFilter.dateRange[0] ? new Date(filter.noteFilter.dateRange[0]) : undefined,
          filter.noteFilter.dateRange[1] ? new Date(filter.noteFilter.dateRange[1]) : undefined
        ]);
      }
      if (filter.noteFilter.author) setNoteAuthorFilter(filter.noteFilter.author);
    }
    
    if (filter.jobFilter) {
      if (filter.jobFilter.status) setJobStatusFilter(filter.jobFilter.status);
      if (filter.jobFilter.dateRange) {
        setJobDateRange([
          filter.jobFilter.dateRange[0] ? new Date(filter.jobFilter.dateRange[0]) : undefined,
          filter.jobFilter.dateRange[1] ? new Date(filter.jobFilter.dateRange[1]) : undefined
        ]);
      }
    }
    
    if (onLoadFilter) {
      onLoadFilter(filter);
    }
  };
  
  const handleToggleGender = (gender: string) => {
    if (genderFilter.includes(gender)) {
      setGenderFilter(genderFilter.filter(g => g !== gender));
    } else {
      setGenderFilter([...genderFilter, gender]);
    }
  };
  
  const handleToggleNoteType = (type: string) => {
    if (noteTypeFilter.includes(type)) {
      setNoteTypeFilter(noteTypeFilter.filter(t => t !== type));
    } else {
      setNoteTypeFilter([...noteTypeFilter, type]);
    }
  };
  
  const handleToggleJobStatus = (status: string) => {
    if (jobStatusFilter.includes(status)) {
      setJobStatusFilter(jobStatusFilter.filter(s => s !== status));
    } else {
      setJobStatusFilter([...jobStatusFilter, status]);
    }
  };

  // Missing import
  const format = (date: Date, formatStr: string) => {
    const { format } = require("date-fns");
    return format(date, formatStr);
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
                      />
                    ) : undefined
                  }
                  noteContent={
                    filterType === 'note' ? (
                      <NoteFilters
                        noteTypeFilter={noteTypeFilter}
                        noteDateRange={noteDateRange}
                        noteAuthorFilter={noteAuthorFilter}
                        onNoteTypeChange={handleToggleNoteType}
                        onDateRangeChange={setNoteDateRange}
                        onAuthorChange={setNoteAuthorFilter}
                      />
                    ) : undefined
                  }
                  jobContent={
                    filterType === 'job' ? (
                      <JobFilters
                        jobStatusFilter={jobStatusFilter}
                        jobDateRange={jobDateRange}
                        onJobStatusChange={handleToggleJobStatus}
                        onDateRangeChange={setJobDateRange}
                      />
                    ) : undefined
                  }
                />
                
                <FilterActions
                  onApply={handleSearch}
                  onSaveClick={() => setShowSaveDialog(!showSaveDialog)}
                  showSaveDialog={showSaveDialog}
                  filterName={filterName}
                  onFilterNameChange={setFilterName}
                  onSaveFilter={handleSaveFilter}
                  canSaveFilters={!!onSaveFilter}
                />
                
                <SavedFiltersList 
                  filters={savedFilters}
                  onLoadFilter={handleLoadFilter}
                />
              </CardContent>
            </Card>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
}
