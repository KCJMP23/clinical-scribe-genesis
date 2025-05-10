
import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MobileOptimized } from '@/pages/MobileOptimized';
import { useIsMobile } from '@/hooks/use-mobile';
import { fhirService } from '@/services/FhirService';
import { useFhirServerConnection } from '@/hooks/fhir/useFhirServerConnection';
import { ServerConfigTabContent } from './fhir/ServerConfigTabContent';
import { ExportTabContent } from './fhir/ExportTabContent';

interface FhirExportProps {
  patientId?: string;
  noteType?: string;
}

export function FhirExport({ patientId, noteType }: FhirExportProps) {
  const [activeTab, setActiveTab] = useState<string>('server');
  const isMobile = useIsMobile();
  
  const {
    isConnected,
    savedServers,
    handleConnectStatus,
    handleSaveServer
  } = useFhirServerConnection();
  
  return (
    <MobileOptimized
      className="mt-6"
      mobileClassName="flex flex-col space-y-4"
      desktopClassName="grid grid-cols-1 gap-4"
    >
      <Tabs 
        value={activeTab} 
        onValueChange={setActiveTab}
        className="w-full"
      >
        <TabsList className={`mb-4 ${isMobile ? 'w-full grid grid-cols-2' : ''}`}>
          <TabsTrigger 
            value="server" 
            className={isMobile ? "flex-1" : ""}
          >
            Server Configuration
          </TabsTrigger>
          <TabsTrigger 
            value="export" 
            className={isMobile ? "flex-1" : ""}
          >
            FHIR Export
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="server" className="space-y-4">
          <ServerConfigTabContent
            onConnectStatus={(connected) => {
              handleConnectStatus(connected);
              if (connected) {
                setActiveTab('export');
              }
            }}
            savedServers={savedServers}
            onSaveServer={handleSaveServer}
          />
        </TabsContent>
        
        <TabsContent value="export" className="space-y-4">
          <ExportTabContent
            isConnected={isConnected}
            patientId={patientId}
            fhirService={fhirService}
          />
        </TabsContent>
      </Tabs>
    </MobileOptimized>
  );
}
