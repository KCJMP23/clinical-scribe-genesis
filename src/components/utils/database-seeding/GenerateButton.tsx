
import { Button } from "@/components/ui/button";
import { Database, Loader2 } from "lucide-react";

interface GenerateButtonProps {
  loading: boolean;
  onClick: () => void;
}

export function GenerateButton({ loading, onClick }: GenerateButtonProps) {
  return (
    <Button
      onClick={onClick}
      disabled={loading}
      className="w-full"
    >
      {loading ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Generating Rich Patient Data...
        </>
      ) : (
        <>
          <Database className="mr-2 h-4 w-4" />
          Generate Rich Patient Records
        </>
      )}
    </Button>
  );
}
