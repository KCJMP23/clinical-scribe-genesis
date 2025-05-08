
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";

interface RichnessSliderProps {
  recordRichness: number;
  setRecordRichness: (value: number) => void;
}

export function RichnessSlider({ recordRichness, setRecordRichness }: RichnessSliderProps) {
  const getRichnessLevel = (value: number): string => {
    if (value < 8) return "Basic";
    if (value < 15) return "Standard";
    return "Comprehensive";
  };

  return (
    <div className="space-y-2">
      <Label htmlFor="recordRichness">Data Richness Level</Label>
      <div className="pt-6">
        <Slider
          id="recordRichness"
          min={1}
          max={25}
          step={1}
          value={[recordRichness]}
          onValueChange={(values) => setRecordRichness(values[0])}
          className="py-2"
        />
      </div>
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>Basic</span>
        <span>Standard</span>
        <span>Comprehensive</span>
      </div>
      <p className="text-xs text-muted-foreground pt-1">
        Current setting: {recordRichness} - {getRichnessLevel(recordRichness)} patient records
      </p>
      <p className="text-xs text-muted-foreground">
        Higher richness may generate up to 250 notes per patient
      </p>
    </div>
  );
}
