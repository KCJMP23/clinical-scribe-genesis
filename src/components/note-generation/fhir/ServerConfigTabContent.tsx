
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FhirServerConfig } from '@/components/fhir/FhirServerConfig';
import { FhirServerConfig as FhirServerConfigType } from '@/services/FhirService';

interface ServerConfigTabContentProps {
  onConnectStatus: (connected: boolean) => void;
  savedServers: FhirServerConfigType[];
  onSaveServer: (config: FhirServerConfigType) => void;
}

export function ServerConfigTabContent({ 
  onConnectStatus, 
  savedServers, 
  onSaveServer 
}: ServerConfigTabContentProps) {
  return (
    <FhirServerConfig 
      onConnect={onConnectStatus} 
      savedServers={savedServers}
      onSaveServer={onSaveServer}
    />
  );
}
