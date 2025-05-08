
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, Database, Info } from "lucide-react";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function DatabaseSeedScript() {
  const [patientCount, setPatientCount] = useState(5);
  const [recordRichness, setRecordRichness] = useState(10);
  const [dataSource, setDataSource] = useState("full");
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
          notesPerPatient: 1, // Start with just 1 note per patient
          dataSource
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

      // Now enhance each patient record with specified richness
      const { data: enhanceData, error: enhanceError } = await supabase.functions.invoke("generate-comprehensive-records", {
        body: { 
          patientIds,
          recordRichness: recordRichness,
          dataSource
        }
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
        description: `Created and enhanced ${patientIds.length} rich patient records`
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
    <Card className="bg-background/70 backdrop-blur-md border-border">
      <CardHeader>
        <CardTitle>Rich Patient Data Generator</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="patientCount">Number of Patients</Label>
            <Input
              id="patientCount"
              type="number"
              min={1}
              max={20}
              value={patientCount}
              onChange={(e) => setPatientCount(parseInt(e.target.value) || 1)}
              className="bg-background/90"
            />
            <p className="text-xs text-muted-foreground">
              Generate between 1-20 patients (recommended: 5)
            </p>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="recordRichness">Data Richness Level</Label>
            <div className="pt-6">
              <Slider
                id="recordRichness"
                min={1}
                max={25}
                step={1}
                value={[recordRichness]}
                onValueChange={(values) => setRecordRichness(values[0])}
                className="py-2"
              />
            </div>
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Basic</span>
              <span>Standard</span>
              <span>Comprehensive</span>
            </div>
            <p className="text-xs text-muted-foreground pt-1">
              Current setting: {recordRichness} - {
                recordRichness < 8 ? "Basic" : recordRichness < 15 ? "Standard" : "Comprehensive"
              } patient records
            </p>
            <p className="text-xs text-muted-foreground">
              Higher richness may generate up to 250 notes per patient
            </p>
          </div>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="dataSource">Data Source</Label>
          <Select 
            value={dataSource}
            onValueChange={setDataSource}
          >
            <SelectTrigger id="dataSource" className="bg-background/90">
              <SelectValue placeholder="Select a data source" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="full">Full Synthesis (AI + Templates)</SelectItem>
              <SelectItem value="templates">Templates Only (Faster)</SelectItem>
              <SelectItem value="ai">AI Generation Only (Better Quality)</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">
            Choose how to generate the clinical data
          </p>
        </div>
        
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
        )}
      </CardContent>
    </Card>
  );
}
