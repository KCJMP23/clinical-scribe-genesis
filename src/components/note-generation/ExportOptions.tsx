
import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StandardExportOptions } from "./exports/StandardExportOptions";
import { FhirExport } from "./FhirExport";
import { useIsMobile } from "@/hooks/use-mobile";

interface ExportOptionsProps {
  patientId?: string;
  noteType?: string;
}

export function ExportOptions({ patientId, noteType }: ExportOptionsProps) {
  const [activeTab, setActiveTab] = useState<string>("standard");
  const isMobile = useIsMobile();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Export Data</CardTitle>
        <CardDescription>
          Export clinical notes in various formats
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className={`mb-4 ${isMobile ? 'w-full grid grid-cols-2' : ''}`}>
            <TabsTrigger value="standard" className={isMobile ? "flex-1" : ""}>
              Standard Export
            </TabsTrigger>
            <TabsTrigger value="fhir" className={isMobile ? "flex-1" : ""}>
              FHIR Export
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="standard">
            <StandardExportOptions 
              patientId={patientId} 
              noteType={noteType} 
            />
          </TabsContent>
          
          <TabsContent value="fhir">
            <FhirExport patientId={patientId} noteType={noteType} />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
