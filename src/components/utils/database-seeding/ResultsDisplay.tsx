
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { SeedResults } from "./usePatientDataGeneration";

interface ResultsDisplayProps {
  results: SeedResults;
}

export function ResultsDisplay({ results }: ResultsDisplayProps) {
  if (!results) return null;

  return (
    <Alert className="mt-4 bg-green-50 border-green-200 text-green-800">
      <AlertTitle>Database Seeded Successfully</AlertTitle>
      <AlertDescription>
        <div className="space-y-3">
          <p>Created {results.patientCount} patient records with rich clinical data.</p>
          
          {results.patients && results.patients.length > 0 && (
            <div className="mt-2">
              <strong>Generated Patients:</strong>
              <ul className="mt-1 list-disc pl-5 max-h-40 overflow-y-auto">
                {results.patients.map((patient: any, index: number) => (
                  <li key={index} className="text-sm">
                    {patient.name} (MRN: {patient.mrn})
                  </li>
                ))}
              </ul>
            </div>
          )}
          
          {results.enhancedData && results.enhancedData.length > 0 && (
            <div className="mt-2">
              <strong>Enhanced Records Summary:</strong>
              <ul className="mt-1 list-disc pl-5">
                {results.enhancedData.map((record: any, index: number) => (
                  <li key={index} className="text-sm">
                    Patient {index + 1}: Added {record.addedData?.conditions || 0} conditions, {' '}
                    {record.addedData?.medications || 0} medications, {' '}
                    {record.addedData?.labs || 0} labs, {' '}
                    {record.addedData?.imaging || 0} imaging studies, {' '}
                    {record.addedData?.notes || 0} notes
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </AlertDescription>
    </Alert>
  );
}
