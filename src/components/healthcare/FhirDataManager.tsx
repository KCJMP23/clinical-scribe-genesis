
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Database, Download, Upload } from "lucide-react";
import { useState } from "react";

export function FhirDataManager() {
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">FHIR Data Management</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Manage, explore, and analyze FHIR resources
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <Badge variant="secondary">FHIR R4</Badge>
          <Badge variant="secondary">STU3</Badge>
          <Badge variant="secondary">DSTU2</Badge>
        </div>
      </div>
      
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search FHIR resources..."
            className="pl-9"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        
        <div className="flex gap-2">
          <Button variant="outline" className="flex-shrink-0">
            <Upload className="mr-1.5 h-4 w-4" />
            Import
          </Button>
          <Button variant="outline" className="flex-shrink-0">
            <Download className="mr-1.5 h-4 w-4" />
            Export
          </Button>
        </div>
      </div>
      
      <Tabs defaultValue="resources">
        <TabsList>
          <TabsTrigger value="resources">Resources</TabsTrigger>
          <TabsTrigger value="explorer">Explorer</TabsTrigger>
          <TabsTrigger value="config">Store Configuration</TabsTrigger>
        </TabsList>
        
        <TabsContent value="resources">
          <Card>
            <CardHeader>
              <CardTitle>FHIR Resources</CardTitle>
              <CardDescription>
                Browse and manage FHIR resources in your healthcare dataset
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="border rounded-md overflow-hidden">
                <div className="grid grid-cols-4 gap-4 p-3 bg-slate-50 dark:bg-slate-800 font-medium text-sm">
                  <div>Resource Type</div>
                  <div>ID</div>
                  <div>Last Updated</div>
                  <div>Actions</div>
                </div>
                
                <div className="divide-y">
                  <div className="grid grid-cols-4 gap-4 p-3 items-center">
                    <div className="font-medium">Patient</div>
                    <div className="text-sm font-mono">patient-12345</div>
                    <div className="text-sm text-muted-foreground">May 5, 2025</div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">View</Button>
                      <Button variant="ghost" size="sm">Edit</Button>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-4 gap-4 p-3 items-center">
                    <div className="font-medium">Observation</div>
                    <div className="text-sm font-mono">obs-67890</div>
                    <div className="text-sm text-muted-foreground">May 6, 2025</div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">View</Button>
                      <Button variant="ghost" size="sm">Edit</Button>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-4 gap-4 p-3 items-center">
                    <div className="font-medium">MedicationRequest</div>
                    <div className="text-sm font-mono">med-req-54321</div>
                    <div className="text-sm text-muted-foreground">May 7, 2025</div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">View</Button>
                      <Button variant="ghost" size="sm">Edit</Button>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="explorer">
          <Card>
            <CardHeader>
              <CardTitle>FHIR Resource Explorer</CardTitle>
              <CardDescription>
                Query and explore FHIR resources using advanced search
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="border rounded-md p-4">
                  <div className="flex gap-4">
                    <div className="flex-1">
                      <label className="block text-sm font-medium mb-1">Resource Type</label>
                      <Input placeholder="Patient, Observation, etc." />
                    </div>
                    
                    <div className="flex-1">
                      <label className="block text-sm font-medium mb-1">Search Parameter</label>
                      <Input placeholder="name, birthdate, etc." />
                    </div>
                    
                    <div className="flex-1">
                      <label className="block text-sm font-medium mb-1">Value</label>
                      <Input placeholder="Search value" />
                    </div>
                  </div>
                  
                  <div className="flex justify-end mt-4">
                    <Button>
                      <Search className="mr-1.5 h-4 w-4" />
                      Search Resources
                    </Button>
                  </div>
                </div>
                
                <div className="border rounded-md p-4">
                  <h3 className="font-medium mb-2">Raw FHIR Query</h3>
                  <div className="bg-slate-100 dark:bg-slate-800 font-mono text-sm p-3 rounded-md mb-4">
                    GET /Patient?name=Smith&gender=male
                  </div>
                  <Button variant="outline">Execute Query</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="config">
          <Card>
            <CardHeader>
              <CardTitle>FHIR Store Configuration</CardTitle>
              <CardDescription>
                Configure settings for your FHIR data store
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">FHIR Store ID</label>
                  <Input placeholder="projects/my-project/locations/us-central1/datasets/my-dataset/fhirStores/my-fhir-store" />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">FHIR Version</label>
                  <div className="flex gap-2">
                    <Button variant="outline" className="flex-1">DSTU2</Button>
                    <Button variant="outline" className="flex-1">STU3</Button>
                    <Button variant="default" className="flex-1">R4</Button>
                  </div>
                </div>
                
                <div className="border-t pt-4">
                  <h3 className="font-medium mb-2">Advanced Configuration</h3>
                  
                  <div className="space-y-2">
                    <div className="flex items-center justify-between p-2 border rounded-md">
                      <span className="text-sm">Enable FHIR Search</span>
                      <Button variant="ghost" size="sm">Enabled</Button>
                    </div>
                    
                    <div className="flex items-center justify-between p-2 border rounded-md">
                      <span className="text-sm">Stream Configuration</span>
                      <Button variant="ghost" size="sm">Configure</Button>
                    </div>
                    
                    <div className="flex items-center justify-between p-2 border rounded-md">
                      <span className="text-sm">Notifications</span>
                      <Button variant="ghost" size="sm">Configure</Button>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
