
import { AdvancedFilter } from "@/types/collaboration";

export type FilterType = 'patient' | 'note' | 'job';

export interface UseAdvancedSearchProps {
  onSearch: (filters: any) => void;
  onSaveFilter?: (filter: Partial<AdvancedFilter>) => void;
  filterType: FilterType;
}

export interface FilterState {
  // Common state
  isFilterOpen: boolean;
  filterName: string;
  showSaveDialog: boolean;
  
  // Patient filters
  genderFilter: string[];
  ageRange: [number, number];
  mrnFilter: string;
  conditionFilter: string[];
  
  // Note filters
  noteTypeFilter: string[];
  noteDateRange: [Date | undefined, Date | undefined];
  noteAuthorFilter: string;
  
  // Job filters
  jobStatusFilter: string[];
  jobDateRange: [Date | undefined, Date | undefined];
}

export interface FilterActions {
  // Common actions
  setIsFilterOpen: (isOpen: boolean) => void;
  setFilterName: (name: string) => void;
  setShowSaveDialog: (show: boolean) => void;
  handleSearch: () => void;
  handleSaveFilter: () => void;
  handleLoadFilter: (filter: AdvancedFilter) => void;
  
  // Patient filter actions
  setAgeRange: (range: [number, number]) => void;
  setMrnFilter: (mrn: string) => void;
  setConditionFilter: (conditions: string[]) => void;
  handleToggleGender: (gender: string) => void;
  
  // Note filter actions
  setNoteDateRange: (range: [Date | undefined, Date | undefined]) => void;
  setNoteAuthorFilter: (author: string) => void;
  handleToggleNoteType: (type: string) => void;
  
  // Job filter actions
  setJobDateRange: (range: [Date | undefined, Date | undefined]) => void;
  handleToggleJobStatus: (status: string) => void;
}

export type UseAdvancedSearchReturn = FilterState & FilterActions;
