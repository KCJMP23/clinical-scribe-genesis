
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileText, FileJson, Download, FileDown } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useIsMobile } from "@/hooks/use-mobile";
import { FhirExport } from "./FhirExport";

interface ExportOptionsProps {
  patientId?: string;
  noteType?: string;
}

export function ExportOptions({ patientId, noteType }: ExportOptionsProps) {
  const [exportFormat, setExportFormat] = useState<string>("json");
  const [includePatientInfo, setIncludePatientInfo] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [activeTab, setActiveTab] = useState<string>("standard");
  const { toast } = useToast();
  const isMobile = useIsMobile();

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
      
      let exportData;
      let fileName;
      let fileContent;
      
      switch (exportFormat) {
        case 'json':
          exportData = includePatientInfo 
            ? notes 
            : notes.map(note => ({ 
                id: note.id, 
                title: note.title, 
                content: note.content, 
                type: note.type,
                created_at: note.created_at
              }));
          
          fileContent = JSON.stringify(exportData, null, 2);
          fileName = `clinical-notes-export-${new Date().toISOString().split('T')[0]}.json`;
          break;
          
        case 'csv':
          if (includePatientInfo) {
            const csvRows = [
              ["Note ID", "Note Title", "Note Type", "Content", "Created At", "Patient ID", "Patient Name", "MRN", "Gender", "DOB"]
            ];
            
            notes.forEach(note => {
              csvRows.push([
                note.id,
                note.title,
                note.type,
                note.content.replace(/\n/g, ' ').replace(/"/g, '""'),
                new Date(note.created_at).toLocaleDateString(),
                note.patient_id,
                `${note.patients.first_name} ${note.patients.last_name}`,
                note.patients.mrn,
                note.patients.gender,
                new Date(note.patients.date_of_birth).toLocaleDateString()
              ]);
            });
            
            fileContent = csvRows.map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
          } else {
            const csvRows = [
              ["Note ID", "Note Title", "Note Type", "Content", "Created At"]
            ];
            
            notes.forEach(note => {
              csvRows.push([
                note.id,
                note.title,
                note.type,
                note.content.replace(/\n/g, ' ').replace(/"/g, '""'),
                new Date(note.created_at).toLocaleDateString()
              ]);
            });
            
            fileContent = csvRows.map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
          }
          
          fileName = `clinical-notes-export-${new Date().toISOString().split('T')[0]}.csv`;
          break;
          
        case 'text':
          fileContent = notes.map(note => {
            let content = `--- ${note.title} (${note.type}) ---\n\n${note.content}\n\n`;
            if (includePatientInfo) {
              content += `Patient: ${note.patients.first_name} ${note.patients.last_name}\n`;
              content += `MRN: ${note.patients.mrn}\n`;
              content += `Gender: ${note.patients.gender}\n`;
              content += `DOB: ${new Date(note.patients.date_of_birth).toLocaleDateString()}\n`;
            }
            content += `Created: ${new Date(note.created_at).toLocaleString()}\n`;
            content += "---------------------------------------------\n\n";
            return content;
          }).join('');
          
          fileName = `clinical-notes-export-${new Date().toISOString().split('T')[0]}.txt`;
          break;
      }
      
      // Create downloadable link
      const blob = new Blob([fileContent], { type: getContentType(exportFormat) });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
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
  
  const getContentType = (format: string): string => {
    switch (format) {
      case 'json': return 'application/json';
      case 'csv': return 'text/csv';
      case 'text': return 'text/plain';
      default: return 'text/plain';
    }
  };
  
  const getFormatIcon = () => {
    switch (exportFormat) {
      case 'json': return <FileJson className="h-4 w-4 mr-2" />;
      case 'csv': return <FileDown className="h-4 w-4 mr-2" />; 
      case 'text': return <FileText className="h-4 w-4 mr-2" />;
      default: return <FileJson className="h-4 w-4 mr-2" />;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Export Data</CardTitle>
        <CardDescription>
          Export clinical notes in various formats
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className={`mb-4 ${isMobile ? 'w-full grid grid-cols-2' : ''}`}>
            <TabsTrigger value="standard" className={isMobile ? "flex-1" : ""}>
              Standard Export
            </TabsTrigger>
            <TabsTrigger value="fhir" className={isMobile ? "flex-1" : ""}>
              FHIR Export
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="standard">
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium">Format</label>
                <div className="flex flex-wrap gap-2">
                  <Badge 
                    variant={exportFormat === "json" ? "default" : "outline"}
                    className="cursor-pointer"
                    onClick={() => setExportFormat("json")}
                  >
                    <FileJson className="h-3 w-3 mr-1" /> JSON
                  </Badge>
                  <Badge 
                    variant={exportFormat === "csv" ? "default" : "outline"}
                    className="cursor-pointer"
                    onClick={() => setExportFormat("csv")}
                  >
                    <FileDown className="h-3 w-3 mr-1" /> CSV
                  </Badge>
                  <Badge 
                    variant={exportFormat === "text" ? "default" : "outline"}
                    className="cursor-pointer"
                    onClick={() => setExportFormat("text")}
                  >
                    <FileText className="h-3 w-3 mr-1" /> Text
                  </Badge>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="includePatientInfo" 
                  checked={includePatientInfo} 
                  onCheckedChange={(checked) => setIncludePatientInfo(checked as boolean)}
                />
                <label 
                  htmlFor="includePatientInfo" 
                  className="text-sm font-medium leading-none cursor-pointer"
                >
                  Include patient information
                </label>
              </div>
              
              <div className="pt-2">
                <Button 
                  onClick={handleExport}
                  disabled={isExporting}
                  className="w-full"
                >
                  {isExporting ? (
                    <>
                      <span className="animate-spin mr-2">⏳</span> Exporting...
                    </>
                  ) : (
                    <>
                      {getFormatIcon()} Export Notes
                    </>
                  )}
                </Button>
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="fhir">
            <FhirExport patientId={patientId} noteType={noteType} />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
