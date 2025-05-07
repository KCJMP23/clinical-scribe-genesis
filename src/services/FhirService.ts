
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
      // Store the server configuration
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
    return !!this.serverConfig;
  }

  /**
   * Export a FHIR bundle to the connected server
   */
  async exportBundle(bundle: Bundle): Promise<{ success: boolean; message: string; resourceIds?: string[] }> {
    if (!this.isConnected()) {
      return { success: false, message: 'Not connected to any FHIR server' };
    }

    try {
      // Create a transaction bundle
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

      // Instead of using the client library, we'll use fetch API
      const headers: HeadersInit = {
        'Content-Type': 'application/fhir+json'
      };

      // Add authentication if configured
      if (this.serverConfig) {
        if (this.serverConfig.authType === 'basic' && this.serverConfig.username && this.serverConfig.password) {
          headers['Authorization'] = `Basic ${btoa(`${this.serverConfig.username}:${this.serverConfig.password}`)}`;
        } else if (this.serverConfig.authType === 'token' && this.serverConfig.token) {
          headers['Authorization'] = `Bearer ${this.serverConfig.token}`;
        }
      }

      // Send the request
      const response = await fetch(`${this.serverConfig?.baseUrl}`, {
        method: 'POST',
        headers,
        body: JSON.stringify(transactionBundle)
      });

      if (!response.ok) {
        throw new Error(`Server responded with ${response.status}: ${response.statusText}`);
      }

      const responseData = await response.json();

      // Simulate resource IDs from response
      const resourceIds = responseData.entry?.map((entry: any) => entry?.response?.location || '') || [];
      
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
    if (!this.isConnected()) {
      throw new Error('Not connected to any FHIR server');
    }

    try {
      // Instead of using client library, we'll use fetch API for validation
      const headers: HeadersInit = {
        'Content-Type': 'application/fhir+json'
      };

      // Add authentication if configured
      if (this.serverConfig) {
        if (this.serverConfig.authType === 'basic' && this.serverConfig.username && this.serverConfig.password) {
          headers['Authorization'] = `Basic ${btoa(`${this.serverConfig.username}:${this.serverConfig.password}`)}`;
        } else if (this.serverConfig.authType === 'token' && this.serverConfig.token) {
          headers['Authorization'] = `Bearer ${this.serverConfig.token}`;
        }
      }

      // Use the $validate operation
      const response = await fetch(`${this.serverConfig?.baseUrl}/${resource.resourceType}/$validate`, {
        method: 'POST',
        headers,
        body: JSON.stringify(resource)
      });

      if (!response.ok) {
        throw new Error(`Validation failed: ${response.statusText}`);
      }

      const validationResult = await response.json();
      
      return {
        valid: validationResult.issue?.every((i: any) => i.severity !== 'error') || false,
        issues: validationResult.issue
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
