
import { useState, useEffect } from "react";
import { useJobsData } from "../useJobsData";
import { useSharedJobsData } from "../useSharedJobsData";
import { useSavedFilters } from "../useSavedFilters";
import { UseHistoryJobsDataReturn } from "./types";
import { AdvancedFilter } from "@/types/collaboration";

export function useHistoryJobsData(user: any): UseHistoryJobsDataReturn {
  const {
    jobs,
    loading,
    refreshJobs,
  } = useJobsData(user);
  
  const {
    sharedJobs,
    loading: loadingShared,
    refreshSharedJobs,
  } = useSharedJobsData(user);
  
  const {
    filters: savedFilters,
  } = useSavedFilters('job');

  return {
    jobs,
    sharedJobs,
    loading,
    loadingShared,
    refreshJobs,
    refreshSharedJobs,
    savedFilters: savedFilters as AdvancedFilter[]
  };
}
