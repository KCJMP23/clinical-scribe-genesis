
import React, { useState } from 'react';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { FhirService } from '@/services/FhirService';
import { FhirMapper } from '@/utils/fhir/FhirMapper';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Loader2, Send, Download, CheckCircle, AlertTriangle } from 'lucide-react';

// Import the type with type-only import to avoid conflicts
import type { FhirExportOptions as FhirExportOptionsType } from '@/services/FhirService';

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
  const [options, setOptions] = useState<FhirExportOptionsType>({
    includeConditions: true,
    includeMedications: true,
    includeLabs: true,
    includeImaging: true,
    includeNotes: true,
    format: 'json'
  });
  
  const [isExporting, setIsExporting] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [exportStatus, setExportStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [exportMessage, setExportMessage] = useState('');
  
  const { toast } = useToast();
  
  const handleOptionChange = (option: keyof FhirExportOptionsType, value: any) => {
    setOptions(prev => ({ ...prev, [option]: value }));
  };
  
  const handleExport = async () => {
    if (!fhirService.isConnected()) {
      toast({
        title: "Not connected",
        description: "Please connect to a FHIR server first",
        variant: "destructive"
      });
      return;
    }
    
    setIsExporting(true);
    setExportStatus('idle');
    setExportMessage('');
    
    try {
      // Generate bundle from patient data
      const bundle = await generatePatientBundle();
      
      // Export to FHIR server
      const result = await fhirService.exportBundle(bundle);
      
      if (result.success) {
        setExportStatus('success');
        setExportMessage(result.message);
        toast({
          title: "Export successful",
          description: result.message
        });
        
        if (onExportComplete) {
          onExportComplete();
        }
      } else {
        setExportStatus('error');
        setExportMessage(result.message);
        toast({
          title: "Export failed",
          description: result.message,
          variant: "destructive"
        });
      }
    } catch (error: any) {
      console.error('Export error:', error);
      setExportStatus('error');
      setExportMessage(error.message || 'Unknown error occurred');
      toast({
        title: "Export failed",
        description: error.message || 'An unexpected error occurred',
        variant: "destructive"
      });
    } finally {
      setIsExporting(false);
    }
  };
  
  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      const bundle = await generatePatientBundle();
      // Safe extraction of patient name or use a default
      const patientResource = bundle.entry?.find(entry => 
        entry.resource?.resourceType === 'Patient'
      )?.resource;
      
      const patientName = patientResource?.id || 'patient';
      
      fhirService.downloadBundle(bundle, options.format, `fhir-export-${patientName}`);
    } catch (error: any) {
      console.error('Download error:', error);
      toast({
        title: "Download failed",
        description: error.message || 'An unexpected error occurred',
        variant: "destructive"
      });
    } finally {
      setIsDownloading(false);
    }
  };
  
  const generatePatientBundle = async () => {
    // Query patient data
    const { data: patientData, error: patientError } = await supabase
      .from('patients')
      .select('*')
      .eq('id', patientId)
      .single();
    
    if (patientError || !patientData) {
      throw new Error(`Error retrieving patient data: ${patientError?.message || 'Not found'}`);
    }
    
    // Query related data based on options
    const conditions = options.includeConditions ? 
      await fetchConditions(patientId!) : [];
      
    const medications = options.includeMedications ? 
      await fetchMedications(patientId!) : [];
      
    const labs = options.includeLabs ? 
      await fetchLabs(patientId!) : [];
      
    const imaging = options.includeImaging ? 
      await fetchImaging(patientId!) : [];
      
    const notes = options.includeNotes ? 
      await fetchNotes(patientId!) : [];
    
    // Create FHIR bundle
    return FhirMapper.createPatientBundle(
      patientData,
      conditions,
      medications,
      labs,
      imaging,
      notes
    );
  };
  
  const fetchConditions = async (patientId: string) => {
    const { data, error } = await supabase
      .from('conditions')
      .select('*')
      .eq('patient_id', patientId);
      
    if (error) {
      console.error('Error fetching conditions:', error);
      return [];
    }
    
    return data || [];
  };
  
  const fetchMedications = async (patientId: string) => {
    const { data, error } = await supabase
      .from('medications')
      .select('*')
      .eq('patient_id', patientId);
      
    if (error) {
      console.error('Error fetching medications:', error);
      return [];
    }
    
    return data || [];
  };
  
  const fetchLabs = async (patientId: string) => {
    const { data, error } = await supabase
      .from('labs')
      .select('*')
      .eq('patient_id', patientId);
      
    if (error) {
      console.error('Error fetching labs:', error);
      return [];
    }
    
    return data || [];
  };
  
  const fetchImaging = async (patientId: string) => {
    const { data, error } = await supabase
      .from('imaging')
      .select('*')
      .eq('patient_id', patientId);
      
    if (error) {
      console.error('Error fetching imaging:', error);
      return [];
    }
    
    return data || [];
  };
  
  const fetchNotes = async (patientId: string) => {
    const { data, error } = await supabase
      .from('medical_notes')
      .select('*')
      .eq('patient_id', patientId);
      
    if (error) {
      console.error('Error fetching notes:', error);
      return [];
    }
    
    return data || [];
  };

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
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="includeConditions" 
                checked={options.includeConditions}
                onCheckedChange={(checked) => 
                  handleOptionChange('includeConditions', !!checked)
                }
              />
              <label 
                htmlFor="includeConditions" 
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                Include Conditions
              </label>
            </div>
            
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="includeMedications" 
                checked={options.includeMedications}
                onCheckedChange={(checked) => 
                  handleOptionChange('includeMedications', !!checked)
                }
              />
              <label 
                htmlFor="includeMedications" 
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                Include Medications
              </label>
            </div>
            
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="includeLabs" 
                checked={options.includeLabs}
                onCheckedChange={(checked) => 
                  handleOptionChange('includeLabs', !!checked)
                }
              />
              <label 
                htmlFor="includeLabs" 
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                Include Lab Results
              </label>
            </div>
            
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="includeImaging" 
                checked={options.includeImaging}
                onCheckedChange={(checked) => 
                  handleOptionChange('includeImaging', !!checked)
                }
              />
              <label 
                htmlFor="includeImaging" 
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                Include Imaging Studies
              </label>
            </div>
            
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="includeNotes" 
                checked={options.includeNotes}
                onCheckedChange={(checked) => 
                  handleOptionChange('includeNotes', !!checked)
                }
              />
              <label 
                htmlFor="includeNotes" 
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                Include Clinical Notes
              </label>
            </div>
          </div>
          
          {exportStatus !== 'idle' && (
            <div className={`p-3 rounded-md ${
              exportStatus === 'success' 
                ? 'bg-green-50 text-green-700' 
                : 'bg-red-50 text-red-700'
            }`}>
              <div className="flex items-center gap-2">
                {exportStatus === 'success' 
                  ? <CheckCircle className="h-4 w-4" /> 
                  : <AlertTriangle className="h-4 w-4" />
                }
                <p className="text-sm font-medium">{exportMessage}</p>
              </div>
            </div>
          )}
          
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={handleExport}
              disabled={isExporting || !fhirService.isConnected()}
              className="flex-1"
            >
              {isExporting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Exporting...
                </>
              ) : (
                <>
                  <Send className="mr-2 h-4 w-4" />
                  Export to Server
                </>
              )}
            </Button>
            
            <Button
              onClick={handleDownload}
              disabled={isDownloading}
              variant="outline"
              className="flex-1"
            >
              {isDownloading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Downloading...
                </>
              ) : (
                <>
                  <Download className="mr-2 h-4 w-4" />
                  Download FHIR Bundle
                </>
              )}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
