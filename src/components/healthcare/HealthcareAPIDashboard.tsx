
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Shield, Database, Settings } from "lucide-react";

export function HealthcareAPIDashboard() {
  return (
    <div className="grid md:grid-cols-2 gap-6">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-xl">INTELLIC Healthcare API Overview</CardTitle>
          <CardDescription>Access and manage healthcare data securely</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            The INTELLIC Healthcare API provides industry-standard protocols and formats for ingesting, 
            storing, analyzing, and integrating healthcare data with cloud-based applications.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div className="flex flex-col items-center p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
              <Shield className="h-8 w-8 text-blue-500 mb-2" />
              <h3 className="font-medium text-sm">HIPAA Compliant</h3>
              <p className="text-xs text-muted-foreground text-center mt-1">
                Secure storage of ePHI and PII data
              </p>
            </div>
            
            <div className="flex flex-col items-center p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
              <Database className="h-8 w-8 text-blue-500 mb-2" />
              <h3 className="font-medium text-sm">Multiple Standards</h3>
              <p className="text-xs text-muted-foreground text-center mt-1">
                FHIR, DICOM, HL7v2 support
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-xl">Dataset Configuration</CardTitle>
          <CardDescription>Manage your healthcare datasets</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            Datasets are containers in your Google Cloud project that hold 
            modality-specific healthcare data stores.
          </p>
          
          <div className="space-y-4">
            <Button variant="outline" className="w-full justify-start">
              <Settings className="mr-2 h-4 w-4" />
              Configure Dataset
            </Button>
            
            <Button variant="outline" className="w-full justify-start">
              <Database className="mr-2 h-4 w-4" />
              View Data Stores
            </Button>
          </div>
        </CardContent>
      </Card>
      
      <Card className="md:col-span-2">
        <CardHeader className="pb-2">
          <CardTitle className="text-xl">Quick Start Guide</CardTitle>
          <CardDescription>Get started with INTELLIC Healthcare API</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="bg-blue-100 text-blue-700 rounded-full h-6 w-6 flex items-center justify-center flex-shrink-0">
                1
              </div>
              <div>
                <h3 className="font-medium text-sm">Create a Dataset</h3>
                <p className="text-sm text-muted-foreground">
                  Create a container for your healthcare data stores in your preferred region.
                </p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="bg-blue-100 text-blue-700 rounded-full h-6 w-6 flex items-center justify-center flex-shrink-0">
                2
              </div>
              <div>
                <h3 className="font-medium text-sm">Set Up Data Stores</h3>
                <p className="text-sm text-muted-foreground">
                  Create FHIR, DICOM, or HL7v2 stores within your dataset.
                </p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="bg-blue-100 text-blue-700 rounded-full h-6 w-6 flex items-center justify-center flex-shrink-0">
                3
              </div>
              <div>
                <h3 className="font-medium text-sm">Import or Create Data</h3>
                <p className="text-sm text-muted-foreground">
                  Import existing data or create new records in your data stores.
                </p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="bg-blue-100 text-blue-700 rounded-full h-6 w-6 flex items-center justify-center flex-shrink-0">
                4
              </div>
              <div>
                <h3 className="font-medium text-sm">Access and Analyze</h3>
                <p className="text-sm text-muted-foreground">
                  Use the INTELLIC Healthcare API to securely access and analyze your healthcare data.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
