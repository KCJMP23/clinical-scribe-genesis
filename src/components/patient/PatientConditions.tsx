
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { Stethoscope } from "lucide-react";

interface Condition {
  id: string;
  patient_id: string;
  name: string;
  status: string;
  onset_date: string | null;
}

interface PatientConditionsProps {
  conditions: Condition[];
}

export function PatientConditions({ conditions }: PatientConditionsProps) {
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
        <CardTitle>Conditions</CardTitle>
      </CardHeader>
      <CardContent>
        {conditions.length > 0 ? (
          <div className="grid gap-4">
            {conditions.map((condition) => (
              <div key={condition.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 border rounded-md">
                <div>
                  <div className="font-medium">{condition.name}</div>
                  {condition.onset_date && (
                    <div className="text-xs text-muted-foreground mt-1">
                      Onset: {formatDate(condition.onset_date)}
                    </div>
                  )}
                </div>
                <Badge 
                  variant={condition.status.toLowerCase() === "active" ? "default" : "secondary"}
                  className="mt-2 sm:mt-0"
                >
                  {condition.status}
                </Badge>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-8 flex justify-center items-center flex-col">
            <Stethoscope className="h-12 w-12 text-muted-foreground mb-3" />
            <p className="text-muted-foreground text-center">
              No conditions found for this patient.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
