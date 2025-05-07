
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { format } from "date-fns";
import { AlertCircle } from "lucide-react";

interface Lab {
  id: string;
  patient_id: string;
  test_name: string;
  result: string;
  reference_range: string | null;
  test_date: string;
}

interface PatientLabsProps {
  labs: Lab[];
}

export function PatientLabs({ labs }: PatientLabsProps) {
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
        <CardTitle>Laboratory Results</CardTitle>
      </CardHeader>
      <CardContent>
        {labs.length > 0 ? (
          <div className="grid gap-4">
            {labs.map((lab) => (
              <div key={lab.id} className="p-3 border rounded-md">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between">
                  <div className="font-medium">{lab.test_name}</div>
                  <div className="text-xs text-muted-foreground">
                    {formatDate(lab.test_date)}
                  </div>
                </div>
                <div className="mt-2">
                  <div className="text-sm"><strong>Result:</strong> {lab.result}</div>
                  {lab.reference_range && (
                    <div className="text-xs text-muted-foreground">
                      <strong>Reference Range:</strong> {lab.reference_range}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-8 flex justify-center items-center flex-col">
            <AlertCircle className="h-12 w-12 text-muted-foreground mb-3" />
            <p className="text-muted-foreground text-center">
              No lab results found for this patient.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
