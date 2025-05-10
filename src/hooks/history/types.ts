
import { AdvancedFilter } from "@/types/collaboration";
import { GenerationJob } from "@/components/history/GenerationHistoryItem";

export interface UseHistoryJobsFilterReturn {
  filteredJobs: GenerationJob[];
  activeTab: string;
  activeFilters: Record<string, any>;
  searchTerm: string;
  handleTabChange: (value: string) => void;
  handleSearch: (filters: any) => void;
  handleClearSearch: () => void;
  handleSaveFilter: (filter: Partial<AdvancedFilter>) => Promise<void | null>;
}

export interface UseHistoryJobsDataReturn {
  jobs: GenerationJob[];
  sharedJobs: GenerationJob[];
  loading: boolean;
  loadingShared: boolean;
  refreshJobs: () => Promise<void>;
  refreshSharedJobs: () => Promise<void>;
  savedFilters: AdvancedFilter[];
}

export interface UseHistoryJobsReturn extends UseHistoryJobsFilterReturn, UseHistoryJobsDataReturn {}
