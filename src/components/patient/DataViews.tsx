
import { TabularNoteViewer } from "@/components/TabularNoteViewer";
import { BigQueryIntegration } from "@/components/BigQueryIntegration";
import { FhirResourceExplorer } from "@/components/fhir/FhirResourceExplorer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TemplateView } from "@/components/patient/TemplateView";

interface DataViewsProps {
  viewMode: 'traditional' | 'tabular' | 'fhir' | 'bigquery' | 'template';
  patientId: string;
}

export function DataViews({ viewMode, patientId }: DataViewsProps) {
  if (viewMode === 'tabular') {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Tabular Note Viewer</CardTitle>
          </CardHeader>
          <CardContent>
            {patientId && <TabularNoteViewer patientId={patientId} />}
          </CardContent>
        </Card>
      </div>
    );
  }
  
  if (viewMode === 'fhir') {
    return (
      <div className="space-y-6">
        <FhirResourceExplorer patientId={patientId} resourceType="Patient" />
      </div>
    );
  }
  
  if (viewMode === 'bigquery') {
    return (
      <div className="space-y-6">
        <BigQueryIntegration />
      </div>
    );
  }

  if (viewMode === 'template') {
    return (
      <div className="space-y-6">
        <TemplateView patientId={patientId} />
      </div>
    );
  }
  
  return null;
}
