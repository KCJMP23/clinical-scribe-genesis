
import { useState } from "react";
import { FhirService, FhirExportOptions as FhirExportOptionsType } from "@/services/FhirService";
import { Bundle } from "fhir/r4";
import { FhirMapper } from "@/utils/fhir/FhirMapper";
import { fetchPatientData, fetchPatientResources } from "@/utils/fhir/fetchPatientData";
import { downloadFhirBundle } from "@/utils/fhir/exportUtils";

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

  const buildPatientBundle = async () => {
    if (!patientId) {
      throw new Error("Cannot export: Missing patient ID");
    }

    // Fetch patient data
    const patient = await fetchPatientData(patientId);
    
    // Fetch related resources based on options
    const resources = await fetchPatientResources(patientId, options);

    // Create FHIR bundle
    return FhirMapper.createPatientBundle(
      patient,
      resources.conditions,
      resources.medications,
      resources.labs,
      resources.imaging,
      resources.notes
    );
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

      // Build the FHIR bundle
      const bundle = await buildPatientBundle();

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
    try {
      setIsDownloading(true);
      setExportStatus('idle');
      
      // Build the FHIR bundle
      const bundle = await buildPatientBundle();

      // Download bundle as file
      if (fhirService) {
        fhirService.downloadBundle(
          bundle, 
          options.format, 
          `patient-${patientId}-fhir-export`
        );
        setExportStatus('success');
        setExportMessage("FHIR bundle downloaded successfully");
      } else {
        // Fallback if fhirService is not available
        downloadFhirBundle(bundle, options.format, `patient-${patientId}-fhir-export`);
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
