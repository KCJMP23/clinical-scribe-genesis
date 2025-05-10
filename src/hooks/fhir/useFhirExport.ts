
import { useState } from "react";
import { FhirService, FhirExportOptions as FhirExportOptionsType } from "@/services/FhirService";
import { Bundle } from "fhir/r4";
import { FhirMapper } from "@/utils/fhir/FhirMapper";
import { supabase } from "@/integrations/supabase/client";

export const useFhirExport = (
  patientId?: string,
  fhirService?: FhirService,
  onExportComplete?: () => void
) => {
  const [options, setOptions] = useState<FhirExportOptionsType>({
    includeConditions: true,
    includeMedications: true,
    includeLabs: true,
    includeImaging: true,
    includeNotes: true,
    format: "json"
  });

  const [isExporting, setIsExporting] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [exportStatus, setExportStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [exportMessage, setExportMessage] = useState("");

  const handleOptionChange = (option: keyof FhirExportOptionsType, value: any) => {
    setOptions(prev => ({ ...prev, [option]: value }));
  };

  const handleExport = async () => {
    if (!patientId || !fhirService || !fhirService.isConnected()) {
      setExportStatus('error');
      setExportMessage("Cannot export: Missing patient ID or FHIR server connection");
      return;
    }

    try {
      setIsExporting(true);
      setExportStatus('idle');
      setExportMessage("");

      // Fetch patient data
      const { data: patient, error: patientError } = await supabase
        .from('patients')
        .select('*')
        .eq('id', patientId)
        .single();

      if (patientError) throw new Error(`Failed to fetch patient: ${patientError.message}`);

      // Fetch related data based on options
      let conditions: any[] = [];
      let medications: any[] = [];
      let labs: any[] = [];
      let imaging: any[] = [];
      let notes: any[] = [];

      if (options.includeConditions) {
        const { data, error } = await supabase
          .from('conditions')
          .select('*')
          .eq('patient_id', patientId);
        
        if (!error) conditions = data || [];
      }

      if (options.includeMedications) {
        const { data, error } = await supabase
          .from('medications')
          .select('*')
          .eq('patient_id', patientId);
        
        if (!error) medications = data || [];
      }

      if (options.includeLabs) {
        const { data, error } = await supabase
          .from('labs')
          .select('*')
          .eq('patient_id', patientId);
        
        if (!error) labs = data || [];
      }

      if (options.includeImaging) {
        const { data, error } = await supabase
          .from('imaging')
          .select('*')
          .eq('patient_id', patientId);
        
        if (!error) imaging = data || [];
      }

      if (options.includeNotes) {
        const { data, error } = await supabase
          .from('medical_notes')
          .select('*')
          .eq('patient_id', patientId);
        
        if (!error) notes = data || [];
      }

      // Create FHIR bundle
      const bundle = FhirMapper.createPatientBundle(
        patient,
        conditions,
        medications,
        labs,
        imaging,
        notes
      );

      // Export to FHIR server
      const result = await fhirService.exportBundle(bundle);

      if (result.success) {
        setExportStatus('success');
        setExportMessage(result.message);
        if (onExportComplete) {
          onExportComplete();
        }
      } else {
        setExportStatus('error');
        setExportMessage(result.message);
      }
    } catch (error: any) {
      setExportStatus('error');
      setExportMessage(`Export failed: ${error.message}`);
      console.error("FHIR export error:", error);
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownload = async () => {
    if (!patientId) {
      setExportStatus('error');
      setExportMessage("Cannot download: Missing patient ID");
      return;
    }

    try {
      setIsDownloading(true);
      setExportStatus('idle');
      
      // Fetch patient data
      const { data: patient, error: patientError } = await supabase
        .from('patients')
        .select('*')
        .eq('id', patientId)
        .single();

      if (patientError) throw new Error(`Failed to fetch patient: ${patientError.message}`);

      // Fetch related data based on options (reusing same code)
      let conditions: any[] = [];
      let medications: any[] = [];
      let labs: any[] = [];
      let imaging: any[] = [];
      let notes: any[] = [];

      if (options.includeConditions) {
        const { data, error } = await supabase
          .from('conditions')
          .select('*')
          .eq('patient_id', patientId);
        
        if (!error) conditions = data || [];
      }

      if (options.includeMedications) {
        const { data, error } = await supabase
          .from('medications')
          .select('*')
          .eq('patient_id', patientId);
        
        if (!error) medications = data || [];
      }

      if (options.includeLabs) {
        const { data, error } = await supabase
          .from('labs')
          .select('*')
          .eq('patient_id', patientId);
        
        if (!error) labs = data || [];
      }

      if (options.includeImaging) {
        const { data, error } = await supabase
          .from('imaging')
          .select('*')
          .eq('patient_id', patientId);
        
        if (!error) imaging = data || [];
      }

      if (options.includeNotes) {
        const { data, error } = await supabase
          .from('medical_notes')
          .select('*')
          .eq('patient_id', patientId);
        
        if (!error) notes = data || [];
      }

      // Create FHIR bundle
      const bundle = FhirMapper.createPatientBundle(
        patient,
        conditions,
        medications,
        labs,
        imaging,
        notes
      );

      // Download bundle as file
      if (fhirService) {
        fhirService.downloadBundle(
          bundle, 
          options.format, 
          `patient-${patient.id}-fhir-export`
        );
        setExportStatus('success');
        setExportMessage("FHIR bundle downloaded successfully");
      } else {
        // Fallback if fhirService is not available
        downloadFhirBundle(bundle, options.format);
        setExportStatus('success');
        setExportMessage("FHIR bundle downloaded successfully");
      }
    } catch (error: any) {
      setExportStatus('error');
      setExportMessage(`Download failed: ${error.message}`);
      console.error("FHIR download error:", error);
    } finally {
      setIsDownloading(false);
    }
  };

  // Fallback download function if fhirService is not available
  const downloadFhirBundle = (bundle: Bundle, format: 'json' | 'xml' = 'json') => {
    const fileName = `fhir-export-${new Date().toISOString().split('T')[0]}.${format === 'json' ? 'json' : 'xml'}`;
    const contentType = format === 'json' ? 'application/fhir+json' : 'application/fhir+xml';
    const content = format === 'json' 
      ? JSON.stringify(bundle, null, 2)
      : '<Bundle xmlns="http://hl7.org/fhir"><!-- XML conversion not implemented --></Bundle>';
    
    const blob = new Blob([content], { type: contentType });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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
};
