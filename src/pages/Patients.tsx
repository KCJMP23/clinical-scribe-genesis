
import { useEffect, useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { PlusCircle, Search, UserCircle, FilterX } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { AdvancedSearch } from "@/components/search/AdvancedSearch";
import { AdvancedFilter } from "@/types/collaboration";
import { useAuth } from "@/contexts/AuthContext";

interface Patient {
  id: string;
  first_name: string;
  last_name: string;
  date_of_birth: string;
  gender: string;
  mrn: string;
}

const Patients = () => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [filteredPatients, setFilteredPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [savedFilters, setSavedFilters] = useState<AdvancedFilter[]>([]);
  const [activeFilters, setActiveFilters] = useState<Record<string, any>>({});
  const navigate = useNavigate();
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
      setSavedFilters(data.map(filter => ({
        id: filter.id,
        name: filter.name,
        // Safely access patientFilter property if it exists in filter_data
        patientFilter: filter.filter_data && 
          typeof filter.filter_data === 'object' && 
          'patientFilter' in filter.filter_data ? 
          filter.filter_data.patientFilter : undefined,
      })));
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
      }]);
      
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
        .eq('filter_type', 'patient_search')
        .single();
      
      if (error) throw error;
      
      if (data && data.filter_data) {
        // Validate filter_data structure before accessing patientFilter
        const filterData = data.filter_data as Record<string, any>;
        if (filterData && typeof filterData === 'object' && 'patientFilter' in filterData) {
          // Replace the undefined functions with appropriate implementations
          // Set the filter values directly to activeFilters
          setActiveFilters(filterData.patientFilter);
          // No need for setActiveFilter - we're directly using activeFilters state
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

  const activeFilterCount = Object.keys(activeFilters).length;

  return (
    <Layout>
      <div className="container py-4 px-0 md:py-6 max-w-screen-xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold">Patients</h1>
            <p className="text-muted-foreground">Manage and view patient records</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search patients..."
                className="pl-8 w-full md:w-[240px]"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              {searchTerm && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-1 top-1.5 h-6 w-6"
                  onClick={handleClearSearch}
                >
                  <FilterX className="h-4 w-4" />
                </Button>
              )}
            </div>
            <div className="flex gap-2">
              <AdvancedSearch 
                onSearch={handleAdvancedSearch}
                onSaveFilter={user ? handleSaveFilter : undefined}
                savedFilters={savedFilters}
                filterType="patient"
              />
              <Button onClick={() => navigate("/patients/new")}>
                <PlusCircle className="mr-1.5 h-4 w-4" />
                Add New Patient
              </Button>
            </div>
          </div>
        </div>
        
        <Card className="bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 shadow-sm">
          <CardHeader className="pb-3">
            <div>
              <CardTitle>Patient List</CardTitle>
              <CardDescription>
                Showing {filteredPatients.length} of {patients.length} patients
              </CardDescription>
            </div>
            
            {activeFilterCount > 0 && (
              <div className="flex items-center gap-2 mt-2">
                <span className="text-sm text-muted-foreground">Active filters:</span>
                {activeFilters.gender?.map((gender: string) => (
                  <Badge key={gender} variant="secondary">
                    Gender: {gender.charAt(0).toUpperCase() + gender.slice(1)}
                  </Badge>
                ))}
                {(activeFilters.ageRange && 
                 (activeFilters.ageRange[0] !== 0 || activeFilters.ageRange[1] !== 100)) && (
                  <Badge variant="secondary">
                    Age: {activeFilters.ageRange[0]}-{activeFilters.ageRange[1]}
                  </Badge>
                )}
                {activeFilters.mrn && (
                  <Badge variant="secondary">
                    MRN: {activeFilters.mrn}
                  </Badge>
                )}
                {activeFilters.conditions?.length > 0 && (
                  <Badge variant="secondary">
                    Conditions: {activeFilters.conditions.length}
                  </Badge>
                )}
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="h-6 px-2"
                  onClick={handleClearSearch}
                >
                  <FilterX className="h-3 w-3 mr-1" />
                  Clear all
                </Button>
              </div>
            )}
          </CardHeader>
          <CardContent>
            <div className="overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>MRN</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Age</TableHead>
                    <TableHead>Gender</TableHead>
                    <TableHead className="w-[100px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center h-24">
                        Loading patients...
                      </TableCell>
                    </TableRow>
                  ) : filteredPatients.length > 0 ? (
                    filteredPatients.map((patient) => (
                      <TableRow 
                        key={patient.id}
                        className="cursor-pointer hover:bg-muted/50"
                        onClick={() => navigate(`/patients/${patient.id}`)}
                      >
                        <TableCell className="font-medium">{patient.mrn}</TableCell>
                        <TableCell>
                          {patient.first_name} {patient.last_name}
                        </TableCell>
                        <TableCell>{calculateAge(patient.date_of_birth)}</TableCell>
                        <TableCell>{patient.gender}</TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/patients/${patient.id}`);
                            }}
                          >
                            <UserCircle className="h-4 w-4" />
                            <span className="sr-only">View patient</span>
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center h-24">
                        {searchTerm || activeFilterCount > 0 ? (
                          <div>
                            <p className="mb-2">No patients match your search criteria.</p>
                            <Button variant="outline" size="sm" onClick={handleClearSearch}>
                              <FilterX className="h-4 w-4 mr-2" />
                              Clear filters
                            </Button>
                          </div>
                        ) : (
                          "No patients available."
                        )}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default Patients;
