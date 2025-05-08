
import { Button } from "@/components/ui/button";
import { RefreshCw, Save } from "lucide-react";

interface FormActionButtonsProps {
  onCancel: () => void;
  onSave: () => void;
  isSaving: boolean;
}

export function FormActionButtons({ onCancel, onSave, isSaving }: FormActionButtonsProps) {
  return (
    <div className="flex justify-end gap-2">
      <Button variant="outline" onClick={onCancel}>
        Cancel
      </Button>
      <Button onClick={onSave} disabled={isSaving}>
        {isSaving ? (
          <>
            <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
            Saving...
          </>
        ) : (
          <>
            <Save className="mr-2 h-4 w-4" />
            Save Changes
          </>
        )}
      </Button>
    </div>
  );
}
