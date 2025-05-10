
import { useHistoryJobsData } from "./history/useHistoryJobsData";
import { useHistoryJobsFilter } from "./history/useHistoryJobsFilter";
import { UseHistoryJobsReturn } from "./history/types";

export function useHistoryJobs(user: any): UseHistoryJobsReturn {
  // Get jobs data
  const {
    jobs,
    sharedJobs,
    loading,
    loadingShared,
    refreshJobs,
    refreshSharedJobs,
    savedFilters
  } = useHistoryJobsData(user);
  
  // Get filtering functionality
  const {
    filteredJobs,
    activeTab,
    activeFilters,
    searchTerm,
    handleTabChange,
    handleSearch,
    handleClearSearch,
    handleSaveFilter
  } = useHistoryJobsFilter(jobs, sharedJobs);

  return {
    // Basic job data
    jobs,
    sharedJobs,
    loading,
    loadingShared,
    refreshJobs,
    refreshSharedJobs,
    savedFilters,
    
    // Filtering and tab management
    filteredJobs,
    activeTab,
    activeFilters,
    searchTerm,
    handleTabChange,
    handleSearch,
    handleClearSearch,
    handleSaveFilter
  };
}
