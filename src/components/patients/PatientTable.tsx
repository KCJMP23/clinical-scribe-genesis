
import { Button } from "@/components/ui/button";
import { UserCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Patient } from "@/types/patient";

interface PatientTableProps {
  patients: Patient[];
  loading: boolean;
  calculateAge: (date: string) => number;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
}

export function PatientTable({
  patients,
  loading,
  calculateAge,
  hasActiveFilters,
  onClearFilters
}: PatientTableProps) {
  const navigate = useNavigate();
  
  return (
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
        ) : patients.length > 0 ? (
          patients.map((patient) => (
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
              {hasActiveFilters ? (
                <div>
                  <p className="mb-2">No patients match your search criteria.</p>
                  <Button variant="outline" size="sm" onClick={onClearFilters}>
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
  );
}

import { FilterX } from "lucide-react";
