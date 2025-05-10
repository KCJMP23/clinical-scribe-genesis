
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { FhirService } from '@/services/FhirService';
import { supabase } from '@/integrations/supabase/client';
import { FhirMapper } from '@/utils/fhir/FhirMapper';
import type { FhirExportOptions as FhirExportOptionsType } from '@/services/FhirService';

export function useFhirExport(
  patientId?: string, 
  fhirService: FhirService,
  onExportComplete?: () => void
) {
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
    if (!patientId) {
      throw new Error('Patient ID is required for FHIR export');
    }
    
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
      await fetchConditions(patientId) : [];
      
    const medications = options.includeMedications ? 
      await fetchMedications(patientId) : [];
      
    const labs = options.includeLabs ? 
      await fetchLabs(patientId) : [];
      
    const imaging = options.includeImaging ? 
      await fetchImaging(patientId) : [];
      
    const notes = options.includeNotes ? 
      await fetchNotes(patientId) : [];
    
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

  return {
    options,
    isExporting,
    isDownloading,
    exportStatus,
    exportMessage,
    handleOptionChange,
    handleExport,
    handleDownload
  };
}
