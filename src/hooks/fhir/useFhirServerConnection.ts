
import { useState, useEffect } from 'react';
import { fhirService, FhirServerConfig as FhirServerConfigType } from '@/services/FhirService';

export function useFhirServerConnection() {
  const [isConnected, setIsConnected] = useState(false);
  const [savedServers, setSavedServers] = useState<FhirServerConfigType[]>([]);
  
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

  return {
    isConnected,
    savedServers,
    handleConnectStatus,
    handleSaveServer
  };
}
