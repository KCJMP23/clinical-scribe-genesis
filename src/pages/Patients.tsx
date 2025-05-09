
import { useNavigate } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { usePatients } from "@/hooks/usePatients";
import { PatientSearch } from "@/components/patients/PatientSearch";
import { PatientTable } from "@/components/patients/PatientTable";
import { ActiveFilters } from "@/components/patients/ActiveFilters";

const Patients = () => {
  const navigate = useNavigate();
  const {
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
  } = usePatients();

  const activeFilterCount = Object.keys(activeFilters).length;

  return (
    <Layout>
      <div className="container py-4 px-0 md:py-6 max-w-screen-xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold">Patients</h1>
            <p className="text-muted-foreground">Manage and view patient records</p>
          </div>
          <PatientSearch 
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            onAdvancedSearch={handleAdvancedSearch}
            onClearSearch={handleClearSearch}
            onSaveFilter={handleSaveFilter}
            savedFilters={savedFilters}
            onNavigateToNewPatient={() => navigate("/patients/new")}
          />
        </div>
        
        <Card className="bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 shadow-sm">
          <CardHeader className="pb-3">
            <div>
              <CardTitle>Patient List</CardTitle>
              <CardDescription>
                Showing {filteredPatients.length} patients
              </CardDescription>
            </div>
            
            <ActiveFilters 
              activeFilters={activeFilters}
              onClearFilters={handleClearSearch}
            />
          </CardHeader>
          <CardContent>
            <div className="overflow-auto">
              <PatientTable 
                patients={filteredPatients}
                loading={loading}
                calculateAge={calculateAge}
                hasActiveFilters={activeFilterCount > 0 || searchTerm.length > 0}
                onClearFilters={handleClearSearch}
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default Patients;
