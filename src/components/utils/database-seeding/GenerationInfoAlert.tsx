
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";

export function GenerationInfoAlert() {
  return (
    <Alert variant="default" className="bg-blue-50 border-blue-200 text-blue-800">
      <Info className="h-4 w-4" />
      <AlertTitle>Enhanced Generation Options</AlertTitle>
      <AlertDescription>
        <p className="text-sm">
          Comprehensive record generation creates realistic patient data including:
        </p>
        <ul className="list-disc pl-5 text-sm mt-2">
          <li>Multiple conditions with appropriate comorbidities</li>
          <li>Medications aligned with diagnoses</li>
          <li>Relevant lab results and imaging studies</li>
          <li>Up to 250 clinical notes of various types</li>
          <li>Chronologically realistic, longitudinal medical timelines</li>
          <li>Care patterns reflecting realistic patient journeys</li>
        </ul>
      </AlertDescription>
    </Alert>
  );
}
