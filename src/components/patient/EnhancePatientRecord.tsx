
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, Database, AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

interface EnhancePatientRecordProps {
  patientId: string;
  onEnhanced: () => void;
}

export function EnhancePatientRecord({ patientId, onEnhanced }: EnhancePatientRecordProps) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<{ message: string; details: any } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const handleEnhanceRecord = async () => {
    try {
      setLoading(true);
      setSuccess(null);
      setError(null);

      const { data, error } = await supabase.functions.invoke("generate-comprehensive-records", {
        body: { patientIds: [patientId] },
      });

      if (error) {
        throw error;
      }

      if (data.success) {
        setSuccess({
          message: "Patient record enhanced successfully",
          details: data.results[0]?.addedData
        });
        
        toast({
          title: "Record Enhanced",
          description: "Patient record has been enhanced with realistic clinical data"
        });
        
        onEnhanced();
      } else {
        throw new Error(data.error || "Unknown error occurred");
      }
    } catch (error: any) {
      setError(error.message || "An unknown error occurred");
      
      toast({
        variant: "destructive",
        title: "Enhancement Failed",
        description: error.message || "An unknown error occurred",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardContent className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-medium">Enhance Patient Record</h3>
            <p className="text-sm text-muted-foreground">
              Generate comprehensive clinical data for this patient
            </p>
          </div>
          
          <Button 
            onClick={handleEnhanceRecord} 
            disabled={loading}
            size="sm"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Enhancing...
              </>
            ) : (
              <>
                <Database className="mr-2 h-4 w-4" />
                Enhance Record
              </>
            )}
          </Button>
        </div>
        
        {success && (
          <Alert variant="default" className="bg-green-50 border-green-200 text-green-800 mt-2">
            <AlertTitle>{success.message}</AlertTitle>
            <AlertDescription>
              <div className="text-sm mt-1">
                <p>Added:</p>
                <ul className="list-disc pl-5 mt-1 space-y-1">
                  <li>{success.details.conditions} medical conditions</li>
                  <li>{success.details.medications} medications</li>
                  <li>{success.details.labs} laboratory tests</li>
                  <li>{success.details.imaging} imaging studies</li>
                  <li>{success.details.notes} clinical notes</li>
                </ul>
              </div>
            </AlertDescription>
          </Alert>
        )}
        
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
