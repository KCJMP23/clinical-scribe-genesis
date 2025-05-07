
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { Pill } from "lucide-react";

interface Medication {
  id: string;
  patient_id: string;
  name: string;
  dosage: string;
  frequency: string;
  start_date: string;
  end_date: string | null;
  active: boolean;
}

interface PatientMedicationsProps {
  medications: Medication[];
}

export function PatientMedications({ medications }: PatientMedicationsProps) {
  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'MMM d, yyyy');
    } catch (e) {
      return dateString;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Medications</CardTitle>
      </CardHeader>
      <CardContent>
        {medications.length > 0 ? (
          <div className="grid gap-4">
            {medications.map((med) => (
              <div key={med.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 border rounded-md">
                <div>
                  <div className="font-medium">{med.name}</div>
                  <div className="text-sm text-muted-foreground">{med.dosage} • {med.frequency}</div>
                  <div className="text-xs text-muted-foreground mt-1">
                    Since {formatDate(med.start_date)}
                    {med.end_date && ` until ${formatDate(med.end_date)}`}
                  </div>
                </div>
                <Badge 
                  variant={med.active ? "default" : "secondary"} 
                  className="mt-2 sm:mt-0"
                >
                  {med.active ? "Active" : "Inactive"}
                </Badge>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-8 flex justify-center items-center flex-col">
            <Pill className="h-12 w-12 text-muted-foreground mb-3" />
            <p className="text-muted-foreground text-center">
              No medications found for this patient.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
