
import { useState } from 'react';
import { Layout } from "@/components/layout/Layout";
import { FhirResourceExplorer } from "@/components/fhir/FhirResourceExplorer";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { FileJson, Database, Server, ExternalLink } from "lucide-react";

export default function FhirBrowser() {
  const [serverConnected, setServerConnected] = useState(false);
  const { toast } = useToast();

  const handleConnect = () => {
    setServerConnected(true);
    toast({
      title: "Connected to FHIR server",
      description: "Successfully connected to the demo FHIR server"
    });
  };

  return (
    <Layout>
      <div className="container py-6">
        <div className="flex flex-col gap-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">FHIR Resource Browser</h1>
              <p className="text-muted-foreground">
                Explore and interact with FHIR resources
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className={`inline-block w-2 h-2 rounded-full ${serverConnected ? 'bg-green-500' : 'bg-amber-500'}`}></span>
              <span className="text-sm text-muted-foreground">
                {serverConnected ? 'Connected to FHIR server' : 'Not connected'}
              </span>
            </div>
          </div>

          <Tabs defaultValue="explorer">
            <TabsList className="mb-6">
              <TabsTrigger value="explorer">Resource Explorer</TabsTrigger>
              <TabsTrigger value="server">Server Configuration</TabsTrigger>
            </TabsList>

            <TabsContent value="explorer">
              {serverConnected ? (
                <FhirResourceExplorer />
              ) : (
                <Card>
                  <CardHeader>
                    <CardTitle>Connect to a FHIR Server</CardTitle>
                    <CardDescription>
                      Configure a FHIR server connection before browsing resources
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="rounded-md bg-amber-50 text-amber-800 p-4 dark:bg-amber-900/20 dark:text-amber-400">
                      <p>You need to connect to a FHIR server to browse resources. Please configure a server connection.</p>
                    </div>
                    
                    <Button variant="default" onClick={handleConnect}>
                      Connect to Demo Server
                    </Button>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="server">
              <Card>
                <CardHeader>
                  <CardTitle>FHIR Server Connection</CardTitle>
                  <CardDescription>
                    Configure your connection to a FHIR server
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex flex-col gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">FHIR Server URL</label>
                      <div className="flex gap-2">
                        <input 
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          placeholder="https://hapi.fhir.org/baseR4"
                          defaultValue="https://hapi.fhir.org/baseR4"
                        />
                        <Button variant="outline" size="sm" className="shrink-0">
                          Test
                        </Button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-1">FHIR Version</label>
                      <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">
                        <option value="R4">R4 (4.0.1)</option>
                        <option value="STU3">STU3 (3.0.2)</option>
                        <option value="DSTU2">DSTU2 (1.0.2)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-1">Authentication</label>
                      <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">
                        <option value="none">None</option>
                        <option value="basic">Basic Authentication</option>
                        <option value="bearer">Bearer Token</option>
                        <option value="oauth">OAuth 2.0</option>
                      </select>
                    </div>
                  </div>
                  
                  <div className="border-t pt-4">
                    <h3 className="font-medium mb-2">Preconfigured Servers</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Button variant="outline" className="justify-start h-auto p-4" onClick={handleConnect}>
                        <div className="flex flex-col items-start text-left">
                          <div className="flex items-center">
                            <Server className="h-4 w-4 mr-2" />
                            <span className="font-medium">HAPI FHIR Server</span>
                          </div>
                          <span className="text-xs text-muted-foreground mt-1">Public R4 Test Server</span>
                        </div>
                      </Button>
                      
                      <Button variant="outline" className="justify-start h-auto p-4">
                        <div className="flex flex-col items-start text-left">
                          <div className="flex items-center">
                            <Database className="h-4 w-4 mr-2" />
                            <span className="font-medium">Synthea Test Data</span>
                          </div>
                          <span className="text-xs text-muted-foreground mt-1">Synthetic Patient Data (R4)</span>
                        </div>
                      </Button>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="justify-between">
                  <Button variant="outline" className="text-xs flex items-center">
                    <ExternalLink className="h-3 w-3 mr-1" />
                    FHIR Server Documentation
                  </Button>
                  <Button onClick={handleConnect}>Connect</Button>
                </CardFooter>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </Layout>
  );
}
