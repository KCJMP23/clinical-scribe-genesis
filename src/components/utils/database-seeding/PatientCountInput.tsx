
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface PatientCountInputProps {
  patientCount: number;
  setPatientCount: (count: number) => void;
}

export function PatientCountInput({ patientCount, setPatientCount }: PatientCountInputProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor="patientCount">Number of Patients</Label>
      <Input
        id="patientCount"
        type="number"
        min={1}
        max={20}
        value={patientCount}
        onChange={(e) => setPatientCount(parseInt(e.target.value) || 1)}
        className="bg-background/90"
      />
      <p className="text-xs text-muted-foreground">
        Generate between 1-20 patients (recommended: 5)
      </p>
    </div>
  );
}
