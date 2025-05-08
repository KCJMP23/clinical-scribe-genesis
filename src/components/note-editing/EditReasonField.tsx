
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface EditReasonFieldProps {
  reason: string;
  onReasonChange: (reason: string) => void;
}

export function EditReasonField({ reason, onReasonChange }: EditReasonFieldProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor="edit-reason" className="text-sm">
        Reason for edit (optional)
      </Label>
      <Input
        id="edit-reason"
        value={reason}
        onChange={(e) => onReasonChange(e.target.value)}
        placeholder="E.g., Corrected patient history, Added more details..."
      />
    </div>
  );
}
