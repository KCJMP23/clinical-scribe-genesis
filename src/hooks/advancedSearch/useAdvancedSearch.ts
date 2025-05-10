
import { useState } from "react";
import { AdvancedFilter } from "@/types/collaboration";
import { 
  UseAdvancedSearchProps, 
  UseAdvancedSearchReturn, 
  FilterState 
} from "./types";
import { 
  buildFilters, 
  buildSaveFilter, 
  loadFilterData 
} from "./filterOperations";
import { toggleFilterItem } from "./filterToggles";

export function useAdvancedSearch({
  onSearch,
  onSaveFilter,
  filterType
}: UseAdvancedSearchProps): UseAdvancedSearchReturn {
  // Common state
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
    const filterState: FilterState = {
      isFilterOpen, filterName, showSaveDialog,
      genderFilter, ageRange, mrnFilter, conditionFilter,
      noteTypeFilter, noteDateRange, noteAuthorFilter,
      jobStatusFilter, jobDateRange
    };
    
    const filters = buildFilters(filterState, filterType);
    onSearch(filters);
    setIsFilterOpen(false);
  };
  
  const handleSaveFilter = () => {
    if (!filterName.trim() || !onSaveFilter) return;
    
    const filterState: FilterState = {
      isFilterOpen, filterName, showSaveDialog,
      genderFilter, ageRange, mrnFilter, conditionFilter,
      noteTypeFilter, noteDateRange, noteAuthorFilter,
      jobStatusFilter, jobDateRange
    };
    
    const filter = buildSaveFilter(filterState, filterType);
    onSaveFilter(filter);
    setFilterName("");
    setShowSaveDialog(false);
  };
  
  const handleToggleGender = (gender: string) => {
    setGenderFilter(toggleFilterItem(genderFilter, gender));
  };
  
  const handleToggleNoteType = (type: string) => {
    setNoteTypeFilter(toggleFilterItem(noteTypeFilter, type));
  };
  
  const handleToggleJobStatus = (status: string) => {
    setJobStatusFilter(toggleFilterItem(jobStatusFilter, status));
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
    
    // Load the selected filter
    const filterState = loadFilterData(filter);
    
    // Apply loaded values
    if (filterState.genderFilter) setGenderFilter(filterState.genderFilter);
    if (filterState.ageRange) setAgeRange(filterState.ageRange);
    if (filterState.mrnFilter) setMrnFilter(filterState.mrnFilter);
    if (filterState.conditionFilter) setConditionFilter(filterState.conditionFilter);
    if (filterState.noteTypeFilter) setNoteTypeFilter(filterState.noteTypeFilter);
    if (filterState.noteDateRange) setNoteDateRange(filterState.noteDateRange);
    if (filterState.noteAuthorFilter) setNoteAuthorFilter(filterState.noteAuthorFilter);
    if (filterState.jobStatusFilter) setJobStatusFilter(filterState.jobStatusFilter);
    if (filterState.jobDateRange) setJobDateRange(filterState.jobDateRange);
  };
  
  return {
    // State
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
    
    // Actions
    handleSearch,
    handleSaveFilter,
    handleToggleGender,
    handleToggleNoteType,
    handleToggleJobStatus,
    handleLoadFilter
  };
}
