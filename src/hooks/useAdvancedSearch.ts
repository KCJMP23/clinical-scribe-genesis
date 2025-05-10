
import { useState } from "react";
import { format } from "date-fns";
import { AdvancedFilter } from "@/types/collaboration";

interface UseAdvancedSearchProps {
  onSearch: (filters: any) => void;
  onSaveFilter?: (filter: Partial<AdvancedFilter>) => void;
  filterType: 'patient' | 'note' | 'job';
}

export function useAdvancedSearch({
  onSearch,
  onSaveFilter,
  filterType
}: UseAdvancedSearchProps) {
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
    setAgeRange, // Added missing setter
    mrnFilter,
    setMrnFilter, // Added missing setter
    conditionFilter,
    setConditionFilter, // Added missing setter
    noteTypeFilter,
    noteDateRange,
    setNoteDateRange, // Added missing setter
    noteAuthorFilter,
    setNoteAuthorFilter, // Added missing setter
    jobStatusFilter,
    jobDateRange,
    setJobDateRange, // Added missing setter
    
    // Actions
    handleSearch,
    handleSaveFilter,
    handleToggleGender,
    handleToggleNoteType,
    handleToggleJobStatus,
    handleLoadFilter
  };
}
