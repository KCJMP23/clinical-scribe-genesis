
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface JobConfigurationProps {
  configuration: any;
}

export function JobConfiguration({ configuration }: JobConfigurationProps) {
  if (!configuration) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-muted-foreground">No configuration data available.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Job Configuration</CardTitle>
        <CardDescription>Settings used for this generation job</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ConfigItem label="Patient Count" value={configuration.patientCount || "—"} />
            <ConfigItem label="Record Richness" value={configuration.recordRichness !== undefined ? `${configuration.recordRichness}/10` : "—"} />
            <ConfigItem label="Location" value={configuration.location || "—"} />
            <ConfigItem 
              label="Use Real-World Statistics" 
              value={configuration.useRealWorldStats !== undefined ? (configuration.useRealWorldStats ? "Yes" : "No") : "—"} 
            />
            <ConfigItem 
              label="Data Source" 
              value={configuration.dataSource || "—"} 
              chip={configuration.dataSource ? true : false}
            />
          </div>

          {configuration.modules && (
            <div>
              <h3 className="text-sm font-medium mb-2">Selected Modules</h3>
              {typeof configuration.modules === 'string' ? (
                <p>{configuration.modules}</p>
              ) : Array.isArray(configuration.modules) ? (
                <div className="flex flex-wrap gap-1">
                  {configuration.modules.map((module: string, idx: number) => (
                    <Badge key={idx} variant="outline">{module}</Badge>
                  ))}
                </div>
              ) : (
                <p>—</p>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function ConfigItem({ label, value, chip = false }: { label: string; value: any; chip?: boolean }) {
  return (
    <div>
      <h3 className="text-sm font-medium mb-1">{label}</h3>
      {chip ? (
        <Badge variant="outline">{value}</Badge>
      ) : (
        <p className="text-sm text-muted-foreground">{value}</p>
      )}
    </div>
  );
}
