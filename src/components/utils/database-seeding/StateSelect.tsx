
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { US_STATES } from "./us-states-data";

interface StateSelectProps {
  selectedState: string;
  setSelectedState: (state: string) => void;
}

export function StateSelect({ selectedState, setSelectedState }: StateSelectProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor="state-select">Location</Label>
      <Select value={selectedState} onValueChange={setSelectedState}>
        <SelectTrigger id="state-select">
          <SelectValue placeholder="Select a state" />
        </SelectTrigger>
        <SelectContent>
          {US_STATES.map(state => (
            <SelectItem key={state.name} value={state.name}>
              {state.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <p className="text-sm text-muted-foreground">
        Patient demographics and conditions will reflect real-world statistics from this location
      </p>
    </div>
  );
}
