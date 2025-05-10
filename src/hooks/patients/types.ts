
import { AdvancedFilter } from "@/types/collaboration";
import { Patient } from "@/types/patient";

export interface UsePatientFiltersReturn {
  filteredPatients: Patient[];
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  savedFilters: AdvancedFilter[];
  activeFilters: Record<string, any>;
  handleAdvancedSearch: (filters: any) => void;
  handleClearSearch: () => void;
  handleSaveFilter: (filter: Partial<AdvancedFilter>) => Promise<void>;
  loadSavedFilter: (filterId: string) => Promise<void>;
}

export interface UsePatientDataReturn {
  patients: Patient[];
  loading: boolean;
  calculateAge: (dateOfBirth: string) => number;
}
