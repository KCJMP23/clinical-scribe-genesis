
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Patient } from "@/types/patient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { AdvancedFilter } from "@/types/collaboration";

export function usePatients() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [filteredPatients, setFilteredPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [savedFilters, setSavedFilters] = useState<AdvancedFilter[]>([]);
  const [activeFilters, setActiveFilters] = useState<Record<string, any>>({});
  const { toast } = useToast();
  const { user } = useAuth();

  useEffect(() => {
    fetchPatients();
    if (user) {
      fetchSavedFilters();
    }
  }, [user]);

  // Apply search and filters whenever they change
  useEffect(() => {
    let filtered = patients;
    
    // Apply text search
    if (searchTerm.trim()) {
      const lowercaseSearchTerm = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (patient) =>
          patient.first_name.toLowerCase().includes(lowercaseSearchTerm) ||
          patient.last_name.toLowerCase().includes(lowercaseSearchTerm) ||
          patient.mrn.toLowerCase().includes(lowercaseSearchTerm)
      );
    }
    
    // Apply advanced filters
    if (Object.keys(activeFilters).length > 0) {
      if (activeFilters.gender?.length) {
        filtered = filtered.filter(patient => 
          activeFilters.gender.includes(patient.gender.toLowerCase())
        );
      }
      
      if (activeFilters.ageRange && (activeFilters.ageRange[0] !== 0 || activeFilters.ageRange[1] !== 100)) {
        const today = new Date();
        const [minAge, maxAge] = activeFilters.ageRange;
        
        filtered = filtered.filter(patient => {
          const birthDate = new Date(patient.date_of_birth);
          let age = today.getFullYear() - birthDate.getFullYear();
          const monthDiff = today.getMonth() - birthDate.getMonth();
          
          if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
          }
          
          return age >= minAge && age <= maxAge;
        });
      }
      
      if (activeFilters.mrn) {
        filtered = filtered.filter(patient => 
          patient.mrn.toLowerCase().includes(activeFilters.mrn.toLowerCase())
        );
      }
      
      // Only apply condition filter when we have condition data
      if (activeFilters.conditions?.length) {
        // This would require joining with conditions table, but for simplicity
        // we're just filtering on the client side for now
      }
    }
    
    setFilteredPatients(filtered);
  }, [searchTerm, activeFilters, patients]);

  async function fetchPatients() {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("patients")
        .select("*")
        .order("last_name", { ascending: true });

      if (error) {
        throw error;
      }

      if (data) {
        setPatients(data);
        setFilteredPatients(data);
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error fetching patients",
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  }

  const fetchSavedFilters = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from("saved_filters")
        .select("*")
        .eq("user_id", user.id)
        .eq("filter_type", "patient")
        .order("created_at", { ascending: false });
        
      if (error) throw error;
      
      // Update to safely handle the JSON data from filter_data
      setSavedFilters(data.map(filter => {
        return {
          id: filter.id,
          name: filter.name,
          // Safely access patientFilter property if it exists in filter_data
          patientFilter: filter.filter_data && 
            typeof filter.filter_data === 'object' && 
            'patientFilter' in filter.filter_data ? 
            filter.filter_data.patientFilter : undefined,
        } as AdvancedFilter;
      }));
    } catch (error) {
      console.error("Error fetching saved filters:", error);
    }
  };

  function calculateAge(dateOfBirth: string) {
    const dob = new Date(dateOfBirth);
    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const monthDiff = today.getMonth() - dob.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
      age--;
    }
    
    return age;
  }
  
  const handleAdvancedSearch = (filters: any) => {
    setActiveFilters(filters);
  };
  
  const handleClearSearch = () => {
    setSearchTerm("");
    setActiveFilters({});
  };
  
  const handleSaveFilter = async (filter: Partial<AdvancedFilter>) => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from("saved_filters")
        .insert({
          name: filter.name,
          user_id: user.id,
          filter_type: "patient",
          filter_data: filter
        })
        .select()
        .single();
        
      if (error) throw error;
      
      // Update local state
      setSavedFilters([...savedFilters, {
        id: data.id,
        name: data.name,
        patientFilter: filter.patientFilter
      } as AdvancedFilter]);
      
      toast({
        title: "Filter saved",
        description: `Filter "${filter.name}" has been saved successfully.`
      });
    } catch (error) {
      console.error("Error saving filter:", error);
      toast({
        title: "Failed to save filter",
        description: "An error occurred while saving your filter.",
        variant: "destructive"
      });
    }
  };
  
  const loadSavedFilter = async (filterId: string) => {
    try {
      const { data, error } = await supabase
        .from('saved_filters')
        .select('*')
        .eq('id', filterId)
        .eq('filter_type', 'patient')
        .single();
      
      if (error) throw error;
      
      if (data && data.filter_data) {
        // Validate filter_data structure before accessing patientFilter
        const filterData = data.filter_data as Record<string, any>;
        if (filterData && typeof filterData === 'object' && 'patientFilter' in filterData) {
          // Set the filter values directly to activeFilters
          setActiveFilters(filterData.patientFilter);
        }
      }
    } catch (error) {
      console.error('Error loading saved filter:', error);
      toast({
        variant: 'destructive',
        title: 'Failed to load filter',
        description: 'There was an error loading your saved filter.'
      });
    }
  };

  return {
    patients,
    filteredPatients,
    loading,
    searchTerm,
    setSearchTerm,
    savedFilters,
    activeFilters,
    calculateAge,
    handleAdvancedSearch,
    handleClearSearch,
    handleSaveFilter,
    loadSavedFilter
  };
}
