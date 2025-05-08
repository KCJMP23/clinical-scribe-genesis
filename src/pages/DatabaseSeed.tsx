
import { useState } from 'react';
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader2, Database, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { DatabaseSeedScript } from "@/components/utils/DatabaseSeedScript";

export default function DatabaseSeed() {
  const [patientCount, setPatientCount] = useState(1);
  const [notesPerPatient, setNotesPerPatient] = useState(5);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [createdPatients, setCreatedPatients] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState("basic");
  const { toast } = useToast();

  const handleSeedDatabase = async () => {
    try {
      setLoading(true);
      setSuccess(null);
      setCreatedPatients([]);

      const { data, error } = await supabase.functions.invoke("seed-database", {
        body: { patientCount, notesPerPatient }
      });

      if (error) {
        throw error;
      }

      if (data.success) {
        setSuccess(data.message);
        if (data.patients) {
          setCreatedPatients(data.patients);
        }
        toast({
          title: "Database seeded successfully",
          description: data.message,
        });
      } else {
        throw new Error(data.error || "Unknown error occurred");
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error seeding database",
        description: error.message || "An unknown error occurred",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="container py-8">
        <h1 className="text-2xl font-bold mb-6">Database Seed Utility</h1>
        
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-4">
            <TabsTrigger value="basic">Basic Seed</TabsTrigger>
            <TabsTrigger value="advanced">Rich Patient Data</TabsTrigger>
          </TabsList>
          
          <TabsContent value="basic">
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>Seed Clinical Database</CardTitle>
                <CardDescription>
                  Generate synthetic patients and clinical notes for demo purposes
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="patientCount">Number of Patients</Label>
                      <Input
                        id="patientCount"
                        type="number"
                        min={1}
                        max={10}
                        value={patientCount}
                        onChange={(e) => setPatientCount(parseInt(e.target.value) || 1)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="notesPerPatient">Notes Per Patient</Label>
                      <Input
                        id="notesPerPatient"
                        type="number"
                        min={1}
                        max={10}
                        value={notesPerPatient}
                        onChange={(e) => setNotesPerPatient(parseInt(e.target.value) || 1)}
                      />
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
                        Seeding Database...
                      </>
                    ) : (
                      <>
                        <Database className="mr-2 h-4 w-4" />
                        Generate Sample Data
                      </>
                    )}
                  </Button>
                  
                  {success && (
                    <Alert variant="default" className="bg-green-50 text-green-800 border-green-200">
                      <Check className="h-4 w-4" />
                      <AlertTitle>Success!</AlertTitle>
                      <AlertDescription>
                        <p>{success}</p>
                        {createdPatients.length > 0 && (
                          <div className="mt-2">
                            <strong>Created Patients:</strong>
                            <ul className="mt-1 list-disc pl-5">
                              {createdPatients.map((patient, index) => (
                                <li key={index} className="text-sm">{patient}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </AlertDescription>
                    </Alert>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="advanced">
            <DatabaseSeedScript />
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
