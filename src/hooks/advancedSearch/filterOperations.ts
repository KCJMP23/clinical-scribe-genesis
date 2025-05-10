
import { format } from "date-fns";
import { AdvancedFilter } from "@/types/collaboration";
import { FilterState, FilterType } from "./types";

export function buildFilters(filterState: FilterState, filterType: FilterType): any {
  const filters: any = {};
  
  if (filterType === 'patient') {
    if (filterState.genderFilter.length > 0) filters.gender = filterState.genderFilter;
    if (filterState.ageRange[0] !== 0 || filterState.ageRange[1] !== 100) filters.ageRange = filterState.ageRange;
    if (filterState.mrnFilter) filters.mrn = filterState.mrnFilter;
    if (filterState.conditionFilter.length > 0) filters.conditions = filterState.conditionFilter;
  }
  
  if (filterType === 'note') {
    if (filterState.noteTypeFilter.length > 0) filters.types = filterState.noteTypeFilter;
    if (filterState.noteDateRange[0] || filterState.noteDateRange[1]) {
      filters.dateRange = [
        filterState.noteDateRange[0] ? format(filterState.noteDateRange[0], 'yyyy-MM-dd') : undefined,
        filterState.noteDateRange[1] ? format(filterState.noteDateRange[1], 'yyyy-MM-dd') : undefined
      ];
    }
    if (filterState.noteAuthorFilter) filters.author = filterState.noteAuthorFilter;
  }
  
  if (filterType === 'job') {
    if (filterState.jobStatusFilter.length > 0) filters.status = filterState.jobStatusFilter;
    if (filterState.jobDateRange[0] || filterState.jobDateRange[1]) {
      filters.dateRange = [
        filterState.jobDateRange[0] ? format(filterState.jobDateRange[0], 'yyyy-MM-dd') : undefined,
        filterState.jobDateRange[1] ? format(filterState.jobDateRange[1], 'yyyy-MM-dd') : undefined
      ];
    }
  }
  
  return filters;
}

export function buildSaveFilter(filterState: FilterState, filterType: FilterType): Partial<AdvancedFilter> {
  const filter: Partial<AdvancedFilter> = {
    name: filterState.filterName,
  };
  
  if (filterType === 'patient') {
    filter.patientFilter = {
      gender: filterState.genderFilter.length > 0 ? filterState.genderFilter : undefined,
      ageRange: filterState.ageRange[0] !== 0 || filterState.ageRange[1] !== 100 ? filterState.ageRange : undefined,
      mrn: filterState.mrnFilter || undefined,
      conditions: filterState.conditionFilter.length > 0 ? filterState.conditionFilter : undefined
    };
  }
  
  if (filterType === 'note') {
    filter.noteFilter = {
      types: filterState.noteTypeFilter.length > 0 ? filterState.noteTypeFilter : undefined,
      dateRange: filterState.noteDateRange[0] || filterState.noteDateRange[1] ? [
        filterState.noteDateRange[0] ? format(filterState.noteDateRange[0], 'yyyy-MM-dd') : '',
        filterState.noteDateRange[1] ? format(filterState.noteDateRange[1], 'yyyy-MM-dd') : ''
      ] : undefined,
      author: filterState.noteAuthorFilter || undefined
    };
  }
  
  if (filterType === 'job') {
    filter.jobFilter = {
      status: filterState.jobStatusFilter.length > 0 ? filterState.jobStatusFilter : undefined,
      dateRange: filterState.jobDateRange[0] || filterState.jobDateRange[1] ? [
        filterState.jobDateRange[0] ? format(filterState.jobDateRange[0], 'yyyy-MM-dd') : '',
        filterState.jobDateRange[1] ? format(filterState.jobDateRange[1], 'yyyy-MM-dd') : ''
      ] : undefined
    };
  }
  
  return filter;
}

export function loadFilterData(filter: AdvancedFilter): Partial<FilterState> {
  const filterState: Partial<FilterState> = {};
  
  if (filter.patientFilter) {
    if (filter.patientFilter.gender) filterState.genderFilter = filter.patientFilter.gender;
    if (filter.patientFilter.ageRange) filterState.ageRange = filter.patientFilter.ageRange;
    if (filter.patientFilter.mrn) filterState.mrnFilter = filter.patientFilter.mrn;
    if (filter.patientFilter.conditions) filterState.conditionFilter = filter.patientFilter.conditions;
  }
  
  if (filter.noteFilter) {
    if (filter.noteFilter.types) filterState.noteTypeFilter = filter.noteFilter.types;
    if (filter.noteFilter.dateRange) {
      filterState.noteDateRange = [
        filter.noteFilter.dateRange[0] ? new Date(filter.noteFilter.dateRange[0]) : undefined,
        filter.noteFilter.dateRange[1] ? new Date(filter.noteFilter.dateRange[1]) : undefined
      ];
    }
    if (filter.noteFilter.author) filterState.noteAuthorFilter = filter.noteFilter.author;
  }
  
  if (filter.jobFilter) {
    if (filter.jobFilter.status) filterState.jobStatusFilter = filter.jobFilter.status;
    if (filter.jobFilter.dateRange) {
      filterState.jobDateRange = [
        filter.jobFilter.dateRange[0] ? new Date(filter.jobFilter.dateRange[0]) : undefined,
        filter.jobFilter.dateRange[1] ? new Date(filter.jobFilter.dateRange[1]) : undefined
      ];
    }
  }
  
  return filterState;
}
