
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { 
  getContentType, 
  formatNotesAsJson, 
  formatNotesAsCsv, 
  formatNotesAsText,
  downloadExportedNotes
} from "@/components/note-generation/exports/exportUtils";

export function useNotesExport(patientId?: string, noteType?: string) {
  const [exportFormat, setExportFormat] = useState<string>("json");
  const [includePatientInfo, setIncludePatientInfo] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const { toast } = useToast();

  const handleExport = async () => {
    try {
      setIsExporting(true);
      
      let query = supabase.from('medical_notes')
        .select(`
          *,
          patients!inner (*)
        `)
        .order('created_at', { ascending: false });
      
      if (patientId) {
        query = query.eq('patient_id', patientId);
      }
      
      if (noteType) {
        query = query.eq('type', noteType);
      }
      
      const { data: notes, error } = await query;
      
      if (error) throw error;
      
      if (!notes || notes.length === 0) {
        toast({
          title: "No data to export",
          description: "There are no notes matching your criteria.",
          variant: "destructive",
        });
        return;
      }
      
      let fileContent: string;
      let fileName: string;
      
      switch (exportFormat) {
        case 'json':
          fileContent = formatNotesAsJson(notes, includePatientInfo);
          fileName = `clinical-notes-export-${new Date().toISOString().split('T')[0]}.json`;
          break;
          
        case 'csv':
          fileContent = formatNotesAsCsv(notes, includePatientInfo);
          fileName = `clinical-notes-export-${new Date().toISOString().split('T')[0]}.csv`;
          break;
          
        case 'text':
          fileContent = formatNotesAsText(notes, includePatientInfo);
          fileName = `clinical-notes-export-${new Date().toISOString().split('T')[0]}.txt`;
          break;
          
        default:
          fileContent = formatNotesAsJson(notes, includePatientInfo);
          fileName = `clinical-notes-export-${new Date().toISOString().split('T')[0]}.json`;
      }
      
      downloadExportedNotes(fileContent, fileName, getContentType(exportFormat));
      
      toast({
        title: "Export successful",
        description: `Successfully exported ${notes.length} notes as ${exportFormat.toUpperCase()}.`,
      });
      
    } catch (error: any) {
      console.error("Export error:", error);
      toast({
        title: "Export failed",
        description: error.message || "Failed to export data. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
  };
  
  return {
    exportFormat,
    setExportFormat,
    includePatientInfo,
    setIncludePatientInfo,
    isExporting,
    handleExport
  };
}
