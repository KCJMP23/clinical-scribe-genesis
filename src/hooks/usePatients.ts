
import { usePatientData } from "./patients/usePatientData";
import { usePatientFilters } from "./patients/usePatientFilters";

export function usePatients() {
  // Get patient data
  const { patients, loading, calculateAge } = usePatientData();
  
  // Get filtering functionality
  const { 
    filteredPatients, 
    searchTerm, 
    setSearchTerm,
    savedFilters,
    activeFilters,
    handleAdvancedSearch,
    handleClearSearch,
    handleSaveFilter,
    loadSavedFilter
  } = usePatientFilters(patients);

  return {
    // Basic patient data
    patients,
    loading,
    calculateAge,
    
    // Filtering and search
    filteredPatients,
    searchTerm,
    setSearchTerm,
    savedFilters,
    activeFilters,
    handleAdvancedSearch,
    handleClearSearch,
    handleSaveFilter,
    loadSavedFilter
  };
}
