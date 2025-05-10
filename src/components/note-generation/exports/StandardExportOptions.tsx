
import React from "react";
import { FormatSelector } from "./FormatSelector";
import { PatientInfoOption } from "./PatientInfoOption";
import { ExportButton } from "./ExportButton";
import { useNotesExport } from "@/hooks/useNotesExport";

interface StandardExportOptionsProps {
  patientId?: string;
  noteType?: string;
}

export function StandardExportOptions({ patientId, noteType }: StandardExportOptionsProps) {
  const {
    exportFormat,
    setExportFormat,
    includePatientInfo,
    setIncludePatientInfo,
    isExporting,
    handleExport
  } = useNotesExport(patientId, noteType);

  return (
    <div className="space-y-4">
      <FormatSelector 
        exportFormat={exportFormat} 
        setExportFormat={setExportFormat} 
      />
      
      <PatientInfoOption 
        includePatientInfo={includePatientInfo}
        setIncludePatientInfo={setIncludePatientInfo}
      />
      
      <div className="pt-2">
        <ExportButton 
          isExporting={isExporting} 
          exportFormat={exportFormat} 
          onClick={handleExport} 
        />
      </div>
    </div>
  );
}
