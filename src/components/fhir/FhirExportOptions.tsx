
import React from 'react';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle
} from '@/components/ui/card';
import { FhirService } from '@/services/FhirService';
import { useFhirExport } from '@/hooks/fhir/useFhirExport';
import { FhirResourceOptions } from './export/FhirResourceOptions';
import { ExportStatusMessage } from './export/ExportStatusMessage';
import { ExportActionButtons } from './export/ExportActionButtons';

interface FhirExportOptionsProps {
  patientId?: string;
  fhirService: FhirService;
  onExportComplete?: () => void;
}

export function FhirExportOptions({ 
  patientId,
  fhirService,
  onExportComplete
}: FhirExportOptionsProps) {
  const {
    options,
    isExporting,
    isDownloading,
    exportStatus,
    exportMessage,
    handleOptionChange,
    handleExport,
    handleDownload
  } = useFhirExport(patientId, fhirService, onExportComplete);

  return (
    <Card>
      <CardHeader>
        <CardTitle>FHIR Export Options</CardTitle>
        <CardDescription>
          Configure what data to include in the FHIR export
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <FhirResourceOptions 
            options={options}
            onOptionChange={handleOptionChange}
          />
          
          <ExportStatusMessage 
            status={exportStatus} 
            message={exportMessage} 
          />
          
          <ExportActionButtons
            isExporting={isExporting}
            isDownloading={isDownloading}
            isConnected={fhirService.isConnected()}
            onExport={handleExport}
            onDownload={handleDownload}
          />
        </div>
      </CardContent>
    </Card>
  );
}
