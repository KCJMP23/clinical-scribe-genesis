import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface Patient {
  id: string;
  name: string;
  mrn: string;
}

interface BatchNoteGeneratorProps {
  patients: Patient[];
  onGenerationComplete?: () => void;
  onNoteTypeChange?: (noteType: string) => void;
}

const NOTE_TYPES = [
  { id: "SOAP Note", label: "SOAP Note" },
  { id: "Progress Note", label: "Progress Note" },
  { id: "H&P", label: "History & Physical (H&P)" },
  { id: "Discharge Summary", label: "Discharge Summary" },
  { id: "Consultation Note", label: "Consultation Note" },
];

export function BatchNoteGenerator({ patients, onGenerationComplete, onNoteTypeChange }: BatchNoteGeneratorProps) {
  const [selectedNoteType, setSelectedNoteType] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedPatients, setSelectedPatients] = useState<string[]>([]);
  const [completedPatients, setCompletedPatients] = useState<string[]>([]);
  const { toast } = useToast();

  const handleNoteTypeChange = (value: string) => {
    setSelectedNoteType(value);
    if (onNoteTypeChange) {
      onNoteTypeChange(value);
    }
  };

  const togglePatientSelection = (patientId: string) => {
    setSelectedPatients(prev => 
      prev.includes(patientId) 
        ? prev.filter(id => id !== patientId)
        : [...prev, patientId]
    );
  };

  const selectAllPatients = () => {
    if (selectedPatients.length === patients.length) {
      setSelectedPatients([]);
    } else {
      setSelectedPatients(patients.map(p => p.id));
    }
  };

  const generateNotes = async () => {
    if (!selectedNoteType) {
      toast({
        title: "Note type required",
        description: "Please select a note type before generating.",
        variant: "destructive",
      });
      return;
    }

    if (selectedPatients.length === 0) {
      toast({
        title: "No patients selected",
        description: "Please select at least one patient.",
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);
    setCompletedPatients([]);

    try {
      const { data, error } = await supabase.functions.invoke("generate-clinical-note", {
        body: {
          patientIds: selectedPatients,
          noteType: selectedNoteType,
          batch: true,
        },
      });

      if (error) {
        throw new Error(error.message);
      }

      if (data.error) {
        throw new Error(data.error);
      }

      // Set completed patients based on successful generations
      setCompletedPatients(data.results
        .filter((result: { success: boolean; patientId: string }) => result.success)
        .map((result: { patientId: string }) => result.patientId)
      );

      const successCount = data.results.filter((r: { success: boolean }) => r.success).length;
      const failCount = data.results.length - successCount;
      
      toast({
        title: "Batch generation complete",
        description: `Successfully generated ${successCount} notes${failCount > 0 ? `, ${failCount} failed` : ''}`,
        variant: failCount > 0 ? "default" : "default",
      });
      
      if (onGenerationComplete) {
        onGenerationComplete();
      }
    } catch (error: any) {
      console.error("Error generating batch notes:", error);
      toast({
        title: "Failed to generate notes",
        description: error.message || "An unknown error occurred",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const isPatientCompleted = (patientId: string) => completedPatients.includes(patientId);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Batch Note Generation</CardTitle>
        <CardDescription>
          Generate the same type of clinical note for multiple patients at once
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <Label className="block text-sm font-medium mb-1">Note Type</Label>
            <Select value={selectedNoteType} onValueChange={handleNoteTypeChange}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select note type" />
              </SelectTrigger>
              <SelectContent>
                {NOTE_TYPES.map((type) => (
                  <SelectItem key={type.id} value={type.id}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-medium">Select Patients</Label>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={selectAllPatients} 
                disabled={isGenerating}
              >
                {selectedPatients.length === patients.length ? 'Deselect All' : 'Select All'}
              </Button>
            </div>
            
            <div className="max-h-60 overflow-y-auto border rounded-md p-2">
              {patients.length > 0 ? (
                <div className="space-y-2">
                  {patients.map((patient) => (
                    <div key={patient.id} className="flex items-center space-x-2 p-2 hover:bg-muted/50 rounded-md">
                      <Checkbox 
                        id={`patient-${patient.id}`}
                        checked={selectedPatients.includes(patient.id)}
                        onCheckedChange={() => togglePatientSelection(patient.id)}
                        disabled={isGenerating}
                      />
                      <Label 
                        htmlFor={`patient-${patient.id}`}
                        className="flex-grow cursor-pointer flex justify-between"
                      >
                        <span>{patient.name}</span>
                        <span className="text-muted-foreground text-sm">MRN: {patient.mrn}</span>
                      </Label>
                      {isPatientCompleted(patient.id) && (
                        <CheckCircle className="h-4 w-4 text-green-500" />
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4 text-muted-foreground">
                  No patients available
                </div>
              )}
            </div>
            
            <div className="text-sm text-muted-foreground">
              {selectedPatients.length} of {patients.length} patients selected
            </div>
          </div>

          <Button 
            onClick={generateNotes} 
            disabled={isGenerating || !selectedNoteType || selectedPatients.length === 0}
            className="w-full"
          >
            {isGenerating ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating {completedPatients.length}/{selectedPatients.length}...
              </>
            ) : (
              'Generate Notes'
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
