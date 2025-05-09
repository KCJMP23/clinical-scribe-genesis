
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LoadingState } from "@/components/ui/loading-state";
import { Button } from "@/components/ui/button";
import { DownloadCloud, ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";

interface PatientListProps {
  patientIds: string[];
}

export function PatientList({ patientIds }: PatientListProps) {
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPatients = async () => {
      if (!patientIds || patientIds.length === 0) {
        setPatients([]);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const { data, error } = await supabase
          .from("patients")
          .select("*")
          .in("id", patientIds);

        if (error) throw error;
        setPatients(data || []);
      } catch (error) {
        console.error("Error fetching patients:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPatients();
  }, [patientIds]);

  const handleDownloadPatients = () => {
    if (!patients.length) return;
    
    const patientData = JSON.stringify(patients, null, 2);
    const blob = new Blob([patientData], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement("a");
    a.href = url;
    a.download = "patients.json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <LoadingState text="Loading patients..." />
        </CardContent>
      </Card>
    );
  }

  if (patients.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center p-4">
            <p className="text-muted-foreground">No patients found for this job.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle>Generated Patients</CardTitle>
          <CardDescription>
            {patients.length} patient records created
          </CardDescription>
        </div>
        <Button 
          onClick={handleDownloadPatients}
          variant="outline"
          className="mt-4 sm:mt-0"
        >
          <DownloadCloud className="h-4 w-4 mr-2" />
          Download Patient Data
        </Button>
      </CardHeader>
      <CardContent>
        <div className="border rounded-md">
          <table className="min-w-full divide-y">
            <thead>
              <tr className="bg-muted">
                <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Name</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">MRN</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Gender</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">DOB</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y">
              {patients.map((patient) => (
                <tr key={patient.id}>
                  <td className="px-4 py-2">
                    {patient.first_name} {patient.last_name}
                  </td>
                  <td className="px-4 py-2">{patient.mrn}</td>
                  <td className="px-4 py-2">{patient.gender === 'M' ? 'Male' : patient.gender === 'F' ? 'Female' : patient.gender}</td>
                  <td className="px-4 py-2">{new Date(patient.date_of_birth).toLocaleDateString()}</td>
                  <td className="px-4 py-2">
                    <Button asChild size="sm" variant="ghost">
                      <Link to={`/patients/${patient.id}`}>
                        <ExternalLink className="h-4 w-4 mr-1" />
                        View
                      </Link>
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
