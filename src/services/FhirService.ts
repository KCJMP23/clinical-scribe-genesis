
import Client from 'fhir-kit-client';
import { Bundle } from 'fhir/r4';
import { toast } from 'sonner';

export interface FhirServerConfig {
  id?: string;
  name: string;
  baseUrl: string;
  authType: 'none' | 'basic' | 'token' | 'oauth2';
  username?: string;
  password?: string;
  token?: string;
  clientId?: string;
  clientSecret?: string;
  scope?: string;
}

export interface FhirExportOptions {
  includeConditions: boolean;
  includeMedications: boolean;
  includeLabs: boolean;
  includeImaging: boolean;
  includeNotes: boolean;
  format: 'json' | 'xml';
}

export class FhirService {
  private client: Client | null = null;
  private serverConfig: FhirServerConfig | null = null;

  constructor(serverConfig?: FhirServerConfig) {
    if (serverConfig) {
      this.connectToServer(serverConfig);
    }
  }

  /**
   * Connect to a FHIR server
   */
  connectToServer(config: FhirServerConfig): boolean {
    try {
      const options: any = {
        baseUrl: config.baseUrl
      };

      // Add authentication based on type
      switch (config.authType) {
        case 'basic':
          if (config.username && config.password) {
            options.customHeaders = {
              Authorization: `Basic ${btoa(`${config.username}:${config.password}`)}`
            };
          }
          break;
        case 'token':
          if (config.token) {
            options.customHeaders = {
              Authorization: `Bearer ${config.token}`
            };
          }
          break;
      }

      this.client = new Client(options);
      this.serverConfig = config;
      
      return true;
    } catch (error) {
      console.error('Failed to connect to FHIR server:', error);
      return false;
    }
  }

  /**
   * Check if connected to a FHIR server
   */
  isConnected(): boolean {
    return !!this.client && !!this.serverConfig;
  }

  /**
   * Export a FHIR bundle to the connected server
   */
  async exportBundle(bundle: Bundle): Promise<{ success: boolean; message: string; resourceIds?: string[] }> {
    if (!this.client) {
      return { success: false, message: 'Not connected to any FHIR server' };
    }

    try {
      // For a real transaction, we'd use transaction bundle type
      const transactionBundle: Bundle = {
        ...bundle,
        type: 'transaction',
        entry: bundle.entry?.map(entry => ({
          ...entry,
          request: {
            method: 'POST',
            url: entry.resource?.resourceType || ''
          }
        }))
      };

      const response = await this.client.transaction({
        body: transactionBundle
      });

      // Extract created resource IDs
      const resourceIds = response.entry?.map(entry => entry?.response?.location || '') || [];
      
      return { 
        success: true, 
        message: `Successfully exported ${bundle.entry?.length || 0} resources to FHIR server`,
        resourceIds
      };
    } catch (error: any) {
      console.error('Failed to export to FHIR server:', error);
      return { success: false, message: `Export failed: ${error.message || 'Unknown error'}` };
    }
  }

  /**
   * Download a FHIR bundle as a file
   */
  downloadBundle(bundle: Bundle, format: 'json' | 'xml' = 'json', filename: string = 'fhir-export'): void {
    try {
      let content: string;
      let contentType: string;
      let fileExtension: string;
      
      if (format === 'xml') {
        // In a real app, you would use a proper XML converter
        // This is a simplified placeholder
        contentType = 'application/fhir+xml';
        fileExtension = 'xml';
        content = '<Bundle xmlns="http://hl7.org/fhir"><!-- XML conversion not implemented --></Bundle>';
      } else {
        contentType = 'application/fhir+json';
        fileExtension = 'json';
        content = JSON.stringify(bundle, null, 2);
      }
      
      const blob = new Blob([content], { type: contentType });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `${filename}.${fileExtension}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success('FHIR bundle downloaded successfully');
    } catch (error: any) {
      console.error('Failed to download FHIR bundle:', error);
      toast.error(`Failed to download: ${error.message || 'Unknown error'}`);
    }
  }

  /**
   * Validate a FHIR resource against the connected server
   */
  async validateResource(resource: any): Promise<{ valid: boolean; issues?: any[] }> {
    if (!this.client) {
      throw new Error('Not connected to any FHIR server');
    }

    try {
      const response = await this.client.operation({
        name: '$validate',
        resourceType: resource.resourceType,
        input: resource
      });
      
      return {
        valid: response.issue?.every(i => i.severity !== 'error') || false,
        issues: response.issue
      };
    } catch (error) {
      console.error('Validation error:', error);
      return { valid: false };
    }
  }

  /**
   * Get current server config
   */
  getServerConfig(): FhirServerConfig | null {
    return this.serverConfig;
  }
}

// Create a singleton instance
export const fhirService = new FhirService();
