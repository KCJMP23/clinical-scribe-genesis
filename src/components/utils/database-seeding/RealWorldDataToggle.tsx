
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { InfoCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface RealWorldDataToggleProps {
  useRealWorldStats: boolean;
  setUseRealWorldStats: (value: boolean) => void;
  selectedState: string;
}

export function RealWorldDataToggle({ 
  useRealWorldStats, 
  setUseRealWorldStats,
  selectedState
}: RealWorldDataToggleProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="space-y-0.5">
          <Label htmlFor="real-world-stats">Use real-world statistics</Label>
          <p className="text-sm text-muted-foreground">
            Generate patients with demographics and disease prevalence matching real-world data
          </p>
        </div>
        <Switch
          id="real-world-stats"
          checked={useRealWorldStats}
          onCheckedChange={setUseRealWorldStats}
        />
      </div>
      
      {useRealWorldStats && (
        <Alert variant="default" className="bg-blue-50 border-blue-200 text-blue-800">
          <InfoCircle className="h-4 w-4" />
          <AlertDescription>
            Data will reflect <strong>{selectedState}</strong> demographics including age distribution, 
            ethnic distribution, and condition prevalence based on CDC and Census data.
          </AlertDescription>
        </Alert>
      )}
      
      {!useRealWorldStats && (
        <Alert variant="default" className="bg-amber-50 border-amber-200 text-amber-800">
          <InfoCircle className="h-4 w-4" />
          <AlertDescription>
            Using uniform random distribution instead of real-world data. Patient conditions will not 
            reflect actual prevalence statistics for {selectedState}.
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
