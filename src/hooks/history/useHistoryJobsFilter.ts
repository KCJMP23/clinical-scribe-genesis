
import { useState, useEffect } from "react";
import { GenerationJob } from "@/components/history/GenerationHistoryItem";
import { useSavedFilters } from "../useSavedFilters";
import { UseHistoryJobsFilterReturn } from "./types";
import { AdvancedFilter } from "@/types/collaboration";

export function useHistoryJobsFilter(
  jobs: GenerationJob[],
  sharedJobs: GenerationJob[]
): UseHistoryJobsFilterReturn {
  const [filteredJobs, setFilteredJobs] = useState<GenerationJob[]>([]);
  const [activeTab, setActiveTab] = useState<string>("my-jobs");
  const [activeFilters, setActiveFilters] = useState<Record<string, any>>({});
  const [searchTerm, setSearchTerm] = useState("");
  
  const {
    saveFilter,
  } = useSavedFilters('job');

  // Apply search and advanced filters to jobs
  useEffect(() => {
    let filtered = activeTab === "my-jobs" ? jobs : sharedJobs;
    
    // Apply text search
    if (searchTerm.trim()) {
      const lowercaseSearchTerm = searchTerm.toLowerCase();
      filtered = filtered.filter(job => 
        job.title.toLowerCase().includes(lowercaseSearchTerm) || 
        job.description?.toLowerCase().includes(lowercaseSearchTerm)
      );
    }
    
    // Apply advanced filters
    if (Object.keys(activeFilters).length > 0) {
      if (activeFilters.status?.length) {
        filtered = filtered.filter(job => activeFilters.status.includes(job.status));
      }
      
      if (activeFilters.dateRange) {
        const [fromDate, toDate] = activeFilters.dateRange;
        
        if (fromDate) {
          const fromDateTime = new Date(fromDate).getTime();
          filtered = filtered.filter(job => 
            new Date(job.created_at).getTime() >= fromDateTime
          );
        }
        
        if (toDate) {
          const toDateTime = new Date(toDate).getTime() + (24 * 60 * 60 * 1000 - 1); // End of day
          filtered = filtered.filter(job => 
            new Date(job.created_at).getTime() <= toDateTime
          );
        }
      }
    }
    
    setFilteredJobs(filtered);
  }, [searchTerm, activeFilters, jobs, sharedJobs, activeTab]);

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    
    if (value === "my-jobs") {
      setFilteredJobs(jobs);
    } else {
      setFilteredJobs(sharedJobs);
    }
  };

  const handleSearch = (filters: any) => {
    if (filters.searchTerm !== undefined) {
      setSearchTerm(filters.searchTerm);
    } else {
      setActiveFilters({...activeFilters, ...filters});
    }
  };

  const handleClearSearch = () => {
    setSearchTerm("");
    setActiveFilters({});
  };

  const handleSaveFilter = (filter: Partial<AdvancedFilter>) => {
    if (filter.name && typeof filter.jobFilter === 'object') {
      return saveFilter(filter.name, filter.jobFilter);
    }
    return Promise.resolve(null);
  };

  return {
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
