
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, Database } from "lucide-react";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";

export function DatabaseSeedScript() {
  const [patientCount, setPatientCount] = useState(5);
  const [recordDepth, setRecordDepth] = useState(10);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any>(null);
  const { toast } = useToast();

  const handleSeedDatabase = async () => {
    if (patientCount < 1 || patientCount > 20) {
      toast({
        title: "Invalid patient count",
        description: "Please enter a number between 1 and 20",
        variant: "destructive"
      });
      return;
    }

    try {
      setLoading(true);
      setResults(null);

      // First, generate the patients using the seed-database function
      const { data: seedData, error: seedError } = await supabase.functions.invoke("seed-database", {
        body: { 
          patientCount, 
          notesPerPatient: 1 // Start with just 1 note per patient
        }
      });

      if (seedError) {
        throw new Error(`Error seeding database: ${seedError.message}`);
      }

      if (!seedData.success) {
        throw new Error(seedData.error || "Unknown error occurred");
      }

      // Extract the patient IDs
      const patientIds = seedData.patients.map((patient: any) => patient.id);

      // Now enhance each patient record
      const { data: enhanceData, error: enhanceError } = await supabase.functions.invoke("generate-comprehensive-records", {
        body: { patientIds }
      });

      if (enhanceError) {
        throw new Error(`Error enhancing records: ${enhanceError.message}`);
      }

      setResults({
        patientCount: patientIds.length,
        patients: seedData.patients,
        enhancedData: enhanceData.results || []
      });

      toast({
        title: "Database seeded successfully",
        description: `Created and enhanced ${patientIds.length} patient records`
      });
    } catch (error: any) {
      console.error("Error in database seeding:", error);
      toast({
        variant: "destructive",
        title: "Seeding failed",
        description: error.message || "An unknown error occurred"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Rich Patient Data Generator</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="patientCount">Number of Patients</Label>
            <Input
              id="patientCount"
              type="number"
              min={1}
              max={20}
              value={patientCount}
              onChange={(e) => setPatientCount(parseInt(e.target.value) || 1)}
            />
            <p className="text-xs text-muted-foreground">
              Generate between 1-20 patients (recommended: 5)
            </p>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="recordDepth">Record Richness</Label>
            <Input
              id="recordDepth"
              type="number"
              min={1}
              max={25}
              value={recordDepth}
              onChange={(e) => setRecordDepth(parseInt(e.target.value) || 1)}
            />
            <p className="text-xs text-muted-foreground">
              Higher values create more detailed patient records (1-25)
            </p>
          </div>
        </div>
        
        <Button
          onClick={handleSeedDatabase}
          disabled={loading}
          className="w-full"
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Generating Rich Patient Data...
            </>
          ) : (
            <>
              <Database className="mr-2 h-4 w-4" />
              Generate Rich Patient Records
            </>
          )}
        </Button>
        
        {results && (
          <Alert className="mt-4 bg-green-50 border-green-200 text-green-800">
            <AlertTitle>Database Seeded Successfully</AlertTitle>
            <AlertDescription>
              <div className="space-y-2">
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
                          Patient {index + 1}: Added {record.addedData.conditions} conditions, 
                          {record.addedData.medications} medications, 
                          {record.addedData.labs} labs, 
                          {record.addedData.imaging} imaging studies, 
                          {record.addedData.notes} notes
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
