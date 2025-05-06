
import { Layout } from "@/components/layout/Layout";
import { QuickStats } from "@/components/dashboard/QuickStats";
import { RecentActivity } from "@/components/dashboard/RecentActivity";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { AlertCircle, Info } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export default function Dashboard() {
  const [syntheaStatus, setSyntheaStatus] = useState<'checking' | 'available' | 'unavailable'>('checking');

  // Check Synthea service status on component mount
  useEffect(() => {
    const checkSyntheaStatus = async () => {
      try {
        // Send a simple ping to the synthea service via our edge function
        const { data, error } = await supabase.functions.invoke('generate-synthetic-data', {
          body: { action: 'status' }
        });
        
        if (!error && data?.status === 'available') {
          setSyntheaStatus('available');
        } else {
          setSyntheaStatus('unavailable');
        }
      } catch (error) {
        console.error("Error checking Synthea status:", error);
        setSyntheaStatus('unavailable');
      }
    };
    
    checkSyntheaStatus();
  }, []);
  
  return (
    <Layout>
      <div className="page-container max-w-full">
        <div className="page-header">
          <h1 className="page-title">Dashboard</h1>
          <p className="page-description">
            Overview of your clinical notes generation activity
          </p>
        </div>
        
        <div className="space-y-6">
          {syntheaStatus !== 'checking' && (
            <Alert variant={syntheaStatus === 'available' ? "default" : "warning"}>
              <div className="flex items-center">
                {syntheaStatus === 'available' ? (
                  <Info className="h-4 w-4" />
                ) : (
                  <AlertCircle className="h-4 w-4" />
                )}
                <AlertTitle className="ml-2">
                  Synthea {syntheaStatus === 'available' ? 'Connected' : 'Not Available'}
                </AlertTitle>
              </div>
              <AlertDescription>
                {syntheaStatus === 'available' ? (
                  "The Synthea service is connected and ready to generate realistic patient data."
                ) : (
                  <>
                    The Synthea service is not available. 
                    The system will use mock data generation instead. 
                    <Link to="/generate" className="underline ml-1">
                      Learn more
                    </Link>
                  </>
                )}
              </AlertDescription>
            </Alert>
          )}
          
          <QuickStats />
          
          <div className="grid gap-6 grid-cols-1 md:grid-cols-3">
            <div className="md:col-span-2">
              <RecentActivity />
            </div>
            <div className="md:col-span-1">
              <div className="grid gap-6 grid-cols-1">
                <QuickActions />
                
                <Card>
                  <CardHeader>
                    <CardTitle>Synthea Integration</CardTitle>
                    <CardDescription>
                      Generate realistic patient data
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <p className="text-sm">
                        This application integrates with Synthea™, an open-source synthetic patient generator 
                        that models the medical history of synthetic patients.
                      </p>
                      
                      <div className="flex flex-col space-y-2">
                        <Button asChild variant="default">
                          <Link to="/generate">Generate Patient Data</Link>
                        </Button>
                        <Button asChild variant="outline">
                          <Link to="/note-generation">Create Clinical Notes</Link>
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
