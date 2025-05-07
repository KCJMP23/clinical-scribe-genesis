
import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, FileJson, FileText, Download, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { FhirMapper } from '@/utils/fhir/FhirMapper';

interface FhirNoteExportProps {
  noteId: string;
  patientId: string;
  onExportComplete?: () => void;
}

export function FhirNoteExport({ noteId, patientId, onExportComplete }: FhirNoteExportProps) {
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);
  const { toast } = useToast();

  const exportNote = async (format: 'json' | 'txt' = 'json') => {
    setIsExporting(true);
    setExportSuccess(false);

    try {
      // Fetch note details
      const { data: note, error: noteError } = await supabase
        .from('medical_notes')
        .select('*')
        .eq('id', noteId)
        .single();
        
      if (noteError) throw new Error(noteError.message);
      if (!note) throw new Error('Note not found');

      // Fetch patient details
      const { data: patient, error: patientError } = await supabase
        .from('patients')
        .select('*')
        .eq('id', patientId)
        .single();
        
      if (patientError) throw new Error(patientError.message);
      if (!patient) throw new Error('Patient not found');

      if (format === 'txt') {
        // Simple text export
        const filename = `${note.type.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.txt`;
        const blob = new Blob([note.content], { type: 'text/plain' });
        downloadBlob(blob, filename);
      } else {
        // Export as FHIR DocumentReference
        const patientFhir = FhirMapper.mapPatient(patient);
        const noteFhir = FhirMapper.mapNote(note, patientId);
        
        // Create a FHIR bundle with the patient and note
        const bundle = FhirMapper.createPatientBundle(
          patient,
          [], // conditions
          [], // medications
          [], // labs
          [], // imaging
          [note] // notes
        );
        
        const filename = `FHIR_Document_${note.id}.json`;
        const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/fhir+json' });
        downloadBlob(blob, filename);
      }

      setExportSuccess(true);
      
      toast({
        title: "Export successful",
        description: `Note exported as ${format.toUpperCase()} successfully.`,
      });
      
      if (onExportComplete) {
        onExportComplete();
      }
    } catch (error: any) {
      console.error("Error exporting note:", error);
      toast({
        title: "Export failed",
        description: error.message || "An unknown error occurred",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
  };
  
  const downloadBlob = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Export Note</CardTitle>
        <CardDescription>
          Export this note in different formats
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            <Button
              onClick={() => exportNote('json')}
              disabled={isExporting}
              className="flex items-center justify-center"
              variant="outline"
            >
              {isExporting ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : exportSuccess ? (
                <CheckCircle className="h-4 w-4 mr-2 text-green-500" />
              ) : (
                <FileJson className="h-4 w-4 mr-2" />
              )}
              FHIR JSON
            </Button>
            
            <Button
              onClick={() => exportNote('txt')}
              disabled={isExporting}
              className="flex items-center justify-center"
              variant="outline"
            >
              {isExporting ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : exportSuccess ? (
                <CheckCircle className="h-4 w-4 mr-2 text-green-500" />
              ) : (
                <FileText className="h-4 w-4 mr-2" />
              )}
              Plain Text
            </Button>
          </div>
          
          <Button 
            onClick={() => window.location.href = '#export'}
            className="w-full mt-2"
            variant="secondary"
          >
            <Download className="h-4 w-4 mr-2" />
            Advanced Export Options
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
