
import React from "react";
import { Checkbox } from "@/components/ui/checkbox";

interface PatientInfoOptionProps {
  includePatientInfo: boolean;
  setIncludePatientInfo: (include: boolean) => void;
}

export function PatientInfoOption({ includePatientInfo, setIncludePatientInfo }: PatientInfoOptionProps) {
  return (
    <div className="flex items-center space-x-2">
      <Checkbox 
        id="includePatientInfo" 
        checked={includePatientInfo} 
        onCheckedChange={(checked) => setIncludePatientInfo(checked === true)}
      />
      <label 
        htmlFor="includePatientInfo" 
        className="text-sm font-medium leading-none cursor-pointer"
      >
        Include patient information
      </label>
    </div>
  );
}
