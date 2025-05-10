
import React from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import type { FhirExportOptions as FhirExportOptionsType } from '@/services/FhirService';

interface FhirResourceOptionsProps {
  options: FhirExportOptionsType;
  onOptionChange: (option: keyof FhirExportOptionsType, value: any) => void;
}

export function FhirResourceOptions({ 
  options, 
  onOptionChange 
}: FhirResourceOptionsProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center space-x-2">
        <Checkbox 
          id="includeConditions" 
          checked={options.includeConditions}
          onCheckedChange={(checked) => 
            onOptionChange('includeConditions', !!checked)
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
            onOptionChange('includeMedications', !!checked)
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
            onOptionChange('includeLabs', !!checked)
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
            onOptionChange('includeImaging', !!checked)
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
            onOptionChange('includeNotes', !!checked)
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
  );
}
