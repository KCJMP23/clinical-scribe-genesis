
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MobileOptimized } from '@/pages/MobileOptimized';
import { FhirServerConfig } from '@/components/fhir/FhirServerConfig';
import { FhirExportOptions } from '@/components/fhir/FhirExportOptions';
import { fhirService, FhirServerConfig as FhirServerConfigType } from '@/services/FhirService';
import { useIsMobile } from '@/hooks/use-mobile';

interface FhirExportProps {
  patientId?: string;
  noteType?: string;
}

export function FhirExport({ patientId, noteType }: FhirExportProps) {
  const [activeTab, setActiveTab] = useState<string>('server');
  const [isConnected, setIsConnected] = useState(false);
  const [savedServers, setSavedServers] = useState<FhirServerConfigType[]>([]);
  const isMobile = useIsMobile();
  
  // Load saved FHIR servers from local storage
  useEffect(() => {
    const loadSavedServers = () => {
      try {
        const savedServersJson = localStorage.getItem('fhirServers');
        if (savedServersJson) {
          const servers = JSON.parse(savedServersJson);
          if (Array.isArray(servers)) {
            setSavedServers(servers);
          }
        }
      } catch (error) {
        console.error('Error loading saved FHIR servers:', error);
      }
    };
    
    loadSavedServers();
    
    // Check if already connected
    setIsConnected(fhirService.isConnected());
  }, []);
  
  // Handle server connection status change
  const handleConnectStatus = (connected: boolean) => {
    setIsConnected(connected);
    if (connected) {
      setActiveTab('export');
    }
  };
  
  // Save FHIR server configuration
  const handleSaveServer = (config: FhirServerConfigType) => {
    const updatedServers = [...savedServers];
    const existingIndex = updatedServers.findIndex(s => 
      s.id === config.id || (s.name === config.name && s.baseUrl === config.baseUrl)
    );
    
    if (existingIndex >= 0) {
      updatedServers[existingIndex] = config;
    } else {
      updatedServers.push(config);
    }
    
    setSavedServers(updatedServers);
    
    try {
      localStorage.setItem('fhirServers', JSON.stringify(updatedServers));
    } catch (error) {
      console.error('Error saving FHIR servers to local storage:', error);
    }
  };
  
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
          <FhirServerConfig 
            onConnect={handleConnectStatus} 
            savedServers={savedServers}
            onSaveServer={handleSaveServer}
          />
        </TabsContent>
        
        <TabsContent value="export" className="space-y-4">
          {isConnected ? (
            <FhirExportOptions
              patientId={patientId}
              fhirService={fhirService}
            />
          ) : (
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
          )}
        </TabsContent>
      </Tabs>
    </MobileOptimized>
  );
}
