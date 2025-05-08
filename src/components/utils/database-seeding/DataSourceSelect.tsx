
import { Label } from "@/components/ui/label";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { DataSource } from "./usePatientDataGeneration";

interface DataSourceSelectProps {
  dataSource: DataSource;
  setDataSource: (source: DataSource) => void;
}

export function DataSourceSelect({ dataSource, setDataSource }: DataSourceSelectProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor="dataSource">Data Source</Label>
      <Select 
        value={dataSource}
        onValueChange={(value) => setDataSource(value as DataSource)}
      >
        <SelectTrigger id="dataSource" className="bg-background/90">
          <SelectValue placeholder="Select a data source" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="full">Full Synthesis (AI + Templates)</SelectItem>
          <SelectItem value="templates">Templates Only (Faster)</SelectItem>
          <SelectItem value="ai">AI Generation Only (Better Quality)</SelectItem>
        </SelectContent>
      </Select>
      <p className="text-xs text-muted-foreground">
        Choose how to generate the clinical data
      </p>
    </div>
  );
}
