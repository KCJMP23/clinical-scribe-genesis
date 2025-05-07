
import { useState } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { 
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from "@/components/ui/form";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Shield } from "lucide-react";
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { 
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const deidentificationSchema = z.object({
  datasetId: z.string().min(1, "Dataset ID is required"),
  outputDatasetId: z.string().min(1, "Output Dataset ID is required"),
  deidentifyDateShift: z.boolean().default(false),
  dateShiftMax: z.string().optional(),
  dateShiftMin: z.string().optional(),
  removePatientInfo: z.boolean().default(true),
  removeProviderInfo: z.boolean().default(false),
  removeQuasisIdentifiers: z.boolean().default(false),
  keepZipCodes: z.boolean().default(false),
  keepCities: z.boolean().default(false),
  customRules: z.string().optional(),
});

type DeidentificationFormValues = z.infer<typeof deidentificationSchema>;

export function DeidentificationService() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [jobStatus, setJobStatus] = useState<"idle" | "running" | "completed" | "failed">("idle");
  const [openDialog, setOpenDialog] = useState(false);
  
  const form = useForm<DeidentificationFormValues>({
    resolver: zodResolver(deidentificationSchema),
    defaultValues: {
      datasetId: "",
      outputDatasetId: "",
      deidentifyDateShift: false,
      removePatientInfo: true,
      removeProviderInfo: false,
      removeQuasisIdentifiers: false,
      keepZipCodes: false,
      keepCities: false,
      customRules: "",
    },
  });
  
  const watchDateShift = form.watch("deidentifyDateShift");
  const watchQuasiIdentifiers = form.watch("removeQuasisIdentifiers");
  
  const onSubmit = (data: DeidentificationFormValues) => {
    setIsSubmitting(true);
    setJobStatus("running");
    
    // Simulate API call
    console.log("De-identification job submitted:", data);
    
    // Simulate job completion after delay
    setTimeout(() => {
      setIsSubmitting(false);
      setJobStatus("completed");
      setOpenDialog(true);
    }, 3000);
  };
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Data De-identification</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Safely redact protected health information from your healthcare datasets
          </p>
        </div>
        
        <div className="flex items-center">
          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
            HIPAA Compliant
          </Badge>
        </div>
      </div>
      
      <Tabs defaultValue="config">
        <TabsList>
          <TabsTrigger value="config">Configuration</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="history">Job History</TabsTrigger>
        </TabsList>
        
        <TabsContent value="config">
          <Card>
            <CardHeader>
              <CardTitle>De-identification Settings</CardTitle>
              <CardDescription>
                Configure how sensitive information should be handled in the output dataset
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="datasetId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Source Dataset ID</FormLabel>
                          <FormControl>
                            <Input placeholder="projects/my-project/locations/us-central1/datasets/source-dataset" {...field} />
                          </FormControl>
                          <FormDescription>
                            The source dataset containing data to de-identify
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="outputDatasetId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Output Dataset ID</FormLabel>
                          <FormControl>
                            <Input placeholder="projects/my-project/locations/us-central1/datasets/output-dataset" {...field} />
                          </FormControl>
                          <FormDescription>
                            Where de-identified data will be stored
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <div className="border rounded-md p-4 space-y-4">
                    <h3 className="text-lg font-medium">PHI Removal Options</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="removePatientInfo"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-3">
                            <FormControl>
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                              <FormLabel>Remove Patient Identifiers</FormLabel>
                              <FormDescription>
                                Redact patient names, IDs, and contact information
                              </FormDescription>
                            </div>
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="removeProviderInfo"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-3">
                            <FormControl>
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                              <FormLabel>Remove Provider Identifiers</FormLabel>
                              <FormDescription>
                                Redact provider names, credentials, and institutions
                              </FormDescription>
                            </div>
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="deidentifyDateShift"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-3">
                            <FormControl>
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                              <FormLabel>Apply Date Shifting</FormLabel>
                              <FormDescription>
                                Shift dates consistently for each patient
                              </FormDescription>
                            </div>
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="removeQuasisIdentifiers"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-3">
                            <FormControl>
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                              <FormLabel>Remove Quasi-Identifiers</FormLabel>
                              <FormDescription>
                                Redact demographic data that could enable re-identification
                              </FormDescription>
                            </div>
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    {watchDateShift && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 border-t pt-4">
                        <FormField
                          control={form.control}
                          name="dateShiftMin"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Minimum Date Shift (days)</FormLabel>
                              <FormControl>
                                <Input type="number" placeholder="-365" {...field} />
                              </FormControl>
                              <FormDescription>
                                Minimum number of days to shift dates
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="dateShiftMax"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Maximum Date Shift (days)</FormLabel>
                              <FormControl>
                                <Input type="number" placeholder="365" {...field} />
                              </FormControl>
                              <FormDescription>
                                Maximum number of days to shift dates
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    )}
                    
                    {watchQuasiIdentifiers && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 border-t pt-4">
                        <FormField
                          control={form.control}
                          name="keepZipCodes"
                          render={({ field }) => (
                            <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-3">
                              <FormControl>
                                <Checkbox
                                  checked={field.value}
                                  onCheckedChange={field.onChange}
                                />
                              </FormControl>
                              <div className="space-y-1 leading-none">
                                <FormLabel>Keep ZIP Code Prefixes</FormLabel>
                                <FormDescription>
                                  Preserve the first 3 digits of ZIP codes
                                </FormDescription>
                              </div>
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="keepCities"
                          render={({ field }) => (
                            <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-3">
                              <FormControl>
                                <Checkbox
                                  checked={field.value}
                                  onCheckedChange={field.onChange}
                                />
                              </FormControl>
                              <div className="space-y-1 leading-none">
                                <FormLabel>Keep City Names</FormLabel>
                                <FormDescription>
                                  Preserve city names in the output
                                </FormDescription>
                              </div>
                            </FormItem>
                          )}
                        />
                      </div>
                    )}
                    
                    <FormField
                      control={form.control}
                      name="customRules"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Custom De-identification Rules (JSON)</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder='{"tagFilterList": {"tags": ["PatientName", "PatientBirthDate"]}}' 
                              className="font-mono text-sm" 
                              rows={6} 
                              {...field} 
                            />
                          </FormControl>
                          <FormDescription>
                            Advanced configuration in JSON format
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "Processing..." : "Start De-identification Process"}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="templates">
          <Card>
            <CardHeader>
              <CardTitle>De-identification Templates</CardTitle>
              <CardDescription>
                Saved configurations for common de-identification scenarios
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="border rounded-md p-4 cursor-pointer hover:bg-slate-50">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-medium">Basic HIPAA Safe Harbor</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      Standard HIPAA Safe Harbor method with 18 identifiers removed
                    </p>
                  </div>
                  <Button variant="outline" size="sm">Apply</Button>
                </div>
              </div>
              
              <div className="border rounded-md p-4 cursor-pointer hover:bg-slate-50">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-medium">Research Dataset</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      Limited dataset with dates preserved and ZIP codes truncated
                    </p>
                  </div>
                  <Button variant="outline" size="sm">Apply</Button>
                </div>
              </div>
              
              <div className="border rounded-md p-4 cursor-pointer hover:bg-slate-50">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-medium">Clinical Trial Ready</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      Advanced de-identification with date shifting and pseudonymization
                    </p>
                  </div>
                  <Button variant="outline" size="sm">Apply</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="history">
          <Card>
            <CardHeader>
              <CardTitle>De-identification Job History</CardTitle>
              <CardDescription>
                Recent de-identification jobs and their status
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="relative">
                <div className="border rounded-md divide-y">
                  <div className="p-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="font-medium">Job-20250507-001</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                            Completed
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            May 7, 2025 at 10:23 AM
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground mt-2">
                          De-identified 1,457 records from COVID-19 dataset
                        </p>
                      </div>
                      <Button variant="outline" size="sm">View Details</Button>
                    </div>
                  </div>
                  
                  <div className="p-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="font-medium">Job-20250506-003</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                            Completed
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            May 6, 2025 at 3:45 PM
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground mt-2">
                          De-identified 892 records from Cardiology dataset
                        </p>
                      </div>
                      <Button variant="outline" size="sm">View Details</Button>
                    </div>
                  </div>
                  
                  <div className="p-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="font-medium">Job-20250505-002</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
                            Failed
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            May 5, 2025 at 9:12 AM
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground mt-2">
                          Error: Invalid dataset configuration
                        </p>
                      </div>
                      <Button variant="outline" size="sm">View Error</Button>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      
      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-green-500" />
              De-identification Complete
            </DialogTitle>
            <DialogDescription>
              Your data has been successfully de-identified and stored in the output dataset.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <h3 className="font-medium text-sm">Job Summary</h3>
              <div className="text-sm mt-1 space-y-1">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Job ID:</span>
                  <span className="font-mono">job-1683024598742</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Records processed:</span>
                  <span>1,245</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">PHI elements redacted:</span>
                  <span>3,891</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Processing time:</span>
                  <span>32 seconds</span>
                </div>
              </div>
            </div>
            
            <div className="border-t pt-4">
              <h3 className="font-medium text-sm">Output Dataset</h3>
              <p className="text-sm text-muted-foreground mt-1">
                The de-identified data is available in your specified output dataset.
              </p>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpenDialog(false)}>
              Close
            </Button>
            <Button>
              View Output Dataset
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
