
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, Database } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

export function BulkRecordEnhancer() {
  const [loading, setLoading] = useState(false);
  const [selectedPatients, setSelectedPatients] = useState<string[]>([]);
  const [patients, setPatients] = useState<Array<{ id: string; name: string; mrn: string }>>([]);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<any>(null);
  const { toast } = useToast();

  // Fetch all patients when component mounts
  useEffect(() => {
    async function fetchPatients() {
      try {
        const { data, error } = await supabase
          .from("patients")
          .select("id, first_name, last_name, mrn")
          .order("last_name", { ascending: true });

        if (error) {
          throw error;
        }

        const formattedPatients = data.map((patient) => ({
          id: patient.id,
          name: `${patient.last_name}, ${patient.first_name}`,
          mrn: patient.mrn,
        }));

        setPatients(formattedPatients);
      } catch (error: any) {
        console.error("Error fetching patients:", error);
        toast({
          variant: "destructive",
          title: "Error fetching patients",
          description: error.message
        });
      }
    }

    fetchPatients();
  }, []);

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedPatients(patients.map(p => p.id));
    } else {
      setSelectedPatients([]);
    }
  };

  const handleTogglePatient = (patientId: string, checked: boolean) => {
    if (checked) {
      setSelectedPatients([...selectedPatients, patientId]);
    } else {
      setSelectedPatients(selectedPatients.filter(id => id !== patientId));
    }
  };

  const handleEnhanceRecords = async () => {
    if (selectedPatients.length === 0) {
      toast({
        variant: "destructive",
        title: "No patients selected",
        description: "Please select at least one patient to enhance"
      });
      return;
    }

    try {
      setLoading(true);
      setResults(null);
      setProgress(0);

      // Process patients in batches of 5 to avoid overloading the server
      const batchSize = 5;
      const batches = [];
      
      for (let i = 0; i < selectedPatients.length; i += batchSize) {
        batches.push(selectedPatients.slice(i, i + batchSize));
      }
      
      let successCount = 0;
      let errorCount = 0;
      const detailedResults = [];
      
      for (let i = 0; i < batches.length; i++) {
        const batch = batches[i];
        
        try {
          const { data, error } = await supabase.functions.invoke("generate-comprehensive-records", {
            body: { patientIds: batch },
          });
          
          if (error) throw error;
          
          if (data.results) {
            successCount += data.results.length;
            detailedResults.push(...data.results);
          }
          
          if (data.errors) {
            errorCount += data.errors.length;
          }
        } catch (error) {
          errorCount += batch.length;
          console.error("Error processing batch:", error);
        }
        
        // Update progress
        setProgress(Math.round(((i + 1) / batches.length) * 100));
      }
      
      setResults({
        totalProcessed: selectedPatients.length,
        successCount,
        errorCount,
        details: detailedResults
      });
      
      toast({
        title: "Enhancement Complete",
        description: `Enhanced ${successCount} patient records. ${errorCount} errors occurred.`,
      });
      
    } catch (error: any) {
      console.error("Error enhancing records:", error);
      toast({
        variant: "destructive",
        title: "Enhancement failed",
        description: error.message || "An unknown error occurred",
      });
    } finally {
      setLoading(false);
    }
  };

  const allSelected = selectedPatients.length === patients.length && patients.length > 0;
  const someSelected = selectedPatients.length > 0 && selectedPatients.length < patients.length;
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Bulk Record Enhancement</CardTitle>
        <CardDescription>
          Generate comprehensive clinical data for multiple patients
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {loading ? (
          <div className="space-y-4">
            <div className="text-center">
              <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">
                Enhancing patient records ({progress}% complete)
              </p>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        ) : (
          <>
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="select-all" 
                checked={allSelected}
                onCheckedChange={(checked) => handleSelectAll(!!checked)}
              />
              <Label htmlFor="select-all" className="font-medium">
                Select All Patients ({patients.length})
              </Label>
            </div>
            
            <div className="max-h-64 overflow-y-auto border rounded-md">
              {patients.length > 0 ? (
                <div className="divide-y">
                  {patients.map((patient) => (
                    <div key={patient.id} className="flex items-center p-3">
                      <Checkbox 
                        id={`patient-${patient.id}`}
                        checked={selectedPatients.includes(patient.id)}
                        onCheckedChange={(checked) => handleTogglePatient(patient.id, !!checked)}
                        className="mr-3"
                      />
                      <Label htmlFor={`patient-${patient.id}`} className="flex-1 cursor-pointer">
                        <div>{patient.name}</div>
                        <div className="text-xs text-muted-foreground">MRN: {patient.mrn}</div>
                      </Label>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 text-center text-muted-foreground">
                  No patients found
                </div>
              )}
            </div>
            
            <Button 
              onClick={handleEnhanceRecords} 
              disabled={selectedPatients.length === 0}
              className="w-full mt-4"
            >
              <Database className="mr-2 h-4 w-4" />
              Enhance Selected Patient Records ({selectedPatients.length})
            </Button>
          </>
        )}
        
        {results && (
          <Alert className="mt-4 bg-green-50 border-green-200 text-green-800">
            <AlertTitle>Enhancement Complete</AlertTitle>
            <AlertDescription>
              <div className="space-y-2">
                <p>
                  Processed {results.totalProcessed} patients: 
                  {results.successCount} successful, {results.errorCount} failed
                </p>
              </div>
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
