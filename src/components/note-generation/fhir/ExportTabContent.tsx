
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FhirExportOptions } from '@/components/fhir/FhirExportOptions';
import { FhirService } from '@/services/FhirService';

interface ExportTabContentProps {
  isConnected: boolean;
  patientId?: string;
  fhirService: FhirService;
}

export function ExportTabContent({ 
  isConnected, 
  patientId,
  fhirService 
}: ExportTabContentProps) {
  if (!isConnected) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Connection Required</CardTitle>
          <CardDescription>
            Connect to a FHIR server before exporting data
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Please configure and connect to a FHIR server in the Server Configuration tab to enable data export.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <FhirExportOptions
      patientId={patientId}
      fhirService={fhirService}
    />
  );
}
