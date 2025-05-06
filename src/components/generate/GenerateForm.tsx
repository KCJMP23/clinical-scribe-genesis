import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";

const formSchema = z.object({
  location: z.string().min(2, { message: "Location is required" }),
  numberOfRecords: z.number().min(1).max(100),
  format: z.enum(["FHIR", "CCDA"]),
  includeNotes: z.boolean(),
  includeLabs: z.boolean(),
  includeImaging: z.boolean(),
  includeMedications: z.boolean(),
  includeAllergies: z.boolean(),
  useAI: z.boolean().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export function GenerateForm() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [generatedPatients, setGeneratedPatients] = useState<Array<{ id: string, name: string }>>([]);
  const [usedFallback, setUsedFallback] = useState(false);
  const [syntheaError, setSyntheaError] = useState<string | null>(null);
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      location: "Massachusetts",
      numberOfRecords: 10,
      format: "FHIR",
      includeNotes: true,
      includeLabs: true,
      includeImaging: true,
      includeMedications: true,
      includeAllergies: true,
      useAI: false,
    },
  });

  async function onSubmit(values: FormValues) {
    setIsGenerating(true);
    setProgress(0);
    setGeneratedPatients([]);
    setSyntheaError(null);
    setUsedFallback(false);
    
    // Start progress simulation
    const interval = setInterval(() => {
      setProgress((prev) => {
        // Cap at 90% until we get the actual response
        if (prev >= 90) {
          return 90;
        }
        return prev + 5;
      });
    }, 300);

    try {
      // Call the edge function to generate synthetic data
      const { data, error } = await supabase.functions.invoke('generate-synthetic-data', {
        body: values
      });

      clearInterval(interval);
      
      if (error) {
        throw new Error(error.message);
      }
      
      // Set progress to 100% and show success message
      setProgress(100);
      setGeneratedPatients(data.patients || []);
      
      // Check if fallback mode was used
      if (data.fallback) {
        setUsedFallback(true);
        toast({
          title: "Generation Complete (Using Fallback Mode)",
          description: `Successfully generated ${values.numberOfRecords} patient records. Synthea integration is not available, used mock data instead.`,
          variant: "warning",
        });
      } else {
        toast({
          title: "Generation Complete",
          description: `Successfully generated ${values.numberOfRecords} patient records for ${values.location}`,
        });
      }
    } catch (error: any) {
      clearInterval(interval);
      setProgress(0);
      setSyntheaError(error.message || "An unexpected error occurred");
      console.error("Error generating data:", error);
      
      toast({
        title: "Generation Failed",
        description: error.message || "An error occurred while generating data",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }

    console.log(values);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <Card className="frosted-panel">
          <CardHeader>
            <CardTitle>Synthea Parameters</CardTitle>
            <CardDescription>Configure the synthetic data generation</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="location"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Location</FormLabel>
                    <FormControl>
                      <Input placeholder="State or City, State" {...field} />
                    </FormControl>
                    <FormDescription>
                      Geographic location for patient demographics (e.g. Massachusetts, Boston, etc)
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="format"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Output Format</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select format" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="FHIR">FHIR R4</SelectItem>
                        <SelectItem value="CCDA">CCDA</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormDescription>Data output format</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="numberOfRecords"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Number of Records: {field.value}</FormLabel>
                  <FormControl>
                    <Slider
                      value={[field.value]}
                      min={1}
                      max={100}
                      step={1}
                      onValueChange={(value) => field.onChange(value[0])}
                    />
                  </FormControl>
                  <FormDescription>
                    Number of patient records to generate (1-100)
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <Card className="frosted-panel">
          <CardHeader>
            <CardTitle>Data Types</CardTitle>
            <CardDescription>Select which data types to include</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="includeNotes"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                    <div className="space-y-0.5">
                      <FormLabel>Clinical Notes</FormLabel>
                      <FormDescription>
                        SOAP, H&P, Discharge, etc.
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              {/* Add new AI Notes field that only appears if includeNotes is true */}
              {form.watch("includeNotes") && (
                <FormField
                  control={form.control}
                  name="useAI"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                      <div className="space-y-0.5">
                        <FormLabel>Use AI for Notes</FormLabel>
                        <FormDescription>
                          Generate more realistic notes using AI
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              )}

              <FormField
                control={form.control}
                name="includeLabs"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                    <div className="space-y-0.5">
                      <FormLabel>Laboratory Results</FormLabel>
                      <FormDescription>
                        Blood work, cultures, etc.
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="includeImaging"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                    <div className="space-y-0.5">
                      <FormLabel>Imaging</FormLabel>
                      <FormDescription>
                        X-Ray, CT, MRI reports, etc.
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="includeMedications"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                    <div className="space-y-0.5">
                      <FormLabel>Medications</FormLabel>
                      <FormDescription>
                        Prescriptions and medication history
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="includeAllergies"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                    <div className="space-y-0.5">
                      <FormLabel>Allergies</FormLabel>
                      <FormDescription>
                        Medication and environmental allergies
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>
          </CardContent>
        </Card>

        {syntheaError && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error Connecting to Synthea</AlertTitle>
            <AlertDescription>
              {syntheaError}
            </AlertDescription>
          </Alert>
        )}

        {usedFallback && (
          <Alert variant="warning">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Using Fallback Mode</AlertTitle>
            <AlertDescription>
              The Synthea integration is not available. Using mock data instead.
              To use actual Synthea integration, make sure the Synthea service is running and configured.
            </AlertDescription>
          </Alert>
        )}

        {isGenerating && (
          <Card className="frosted-panel">
            <CardHeader>
              <CardTitle>Generation Progress</CardTitle>
              <CardDescription>Creating synthetic patient data</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>{progress}%</span>
                  <span>Generating patients...</span>
                </div>
                <Progress value={progress} className="h-2" />
              </div>
            </CardContent>
          </Card>
        )}
        
        {!isGenerating && generatedPatients.length > 0 && (
          <Card className="frosted-panel">
            <CardHeader>
              <CardTitle>Generated Patients</CardTitle>
              <CardDescription>Successfully created {generatedPatients.length} synthetic patients</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="max-h-40 overflow-y-auto">
                <ul className="space-y-1">
                  {generatedPatients.map(patient => (
                    <li key={patient.id} className="text-sm">
                      {patient.name}
                    </li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="flex justify-end">
          <Button type="submit" disabled={isGenerating}>
            {isGenerating ? "Generating..." : "Generate Records"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
