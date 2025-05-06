
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { FileText, FileCsv, FileJson, Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface ExportOptionsProps {
  patientId?: string;
  noteType?: string;
}

type ExportFormat = "json" | "csv" | "text";

export function ExportOptions({ patientId, noteType }: ExportOptionsProps) {
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>("json");
  const [isExporting, setIsExporting] = useState(false);
  const { toast } = useToast();

  const handleExport = async () => {
    if (!patientId && !noteType) {
      toast({
        title: "Export parameters missing",
        description: "Please select a patient and note type to export",
        variant: "destructive",
      });
      return;
    }
    
    setIsExporting(true);
    
    try {
      // Fetch the patient's notes
      let query = supabase
        .from("medical_notes")
        .select("*");
      
      if (patientId) {
        query = query.eq("patient_id", patientId);
      }
      
      if (noteType) {
        query = query.eq("type", noteType);
      }
      
      const { data, error } = await query;
      
      if (error) throw error;
      
      if (!data || data.length === 0) {
        toast({
          title: "No data to export",
          description: "There are no notes matching your selection",
          variant: "destructive",
        });
        return;
      }
      
      // Format the data based on selected format
      let content: string = "";
      let filename: string = "";
      let mimeType: string = "";
      
      switch (selectedFormat) {
        case "json":
          content = JSON.stringify(data, null, 2);
          filename = `clinical_notes_${Date.now()}.json`;
          mimeType = "application/json";
          break;
        
        case "csv":
          // Create CSV headers
          const headers = Object.keys(data[0]).join(",");
          const rows = data.map(item => 
            Object.values(item)
              .map(val => typeof val === "string" ? `"${val.replace(/"/g, '""')}"` : val)
              .join(",")
          );
          content = [headers, ...rows].join("\n");
          filename = `clinical_notes_${Date.now()}.csv`;
          mimeType = "text/csv";
          break;
        
        case "text":
          // Simple text format: title, type, content
          content = data.map(note => 
            `${note.title}\n${note.type}\n\n${note.content}\n\n${"=".repeat(80)}\n\n`
          ).join("");
          filename = `clinical_notes_${Date.now()}.txt`;
          mimeType = "text/plain";
          break;
      }
      
      // Create download link
      const blob = new Blob([content], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast({
        title: "Export successful",
        description: `Notes exported as ${selectedFormat.toUpperCase()} format`,
      });
      
    } catch (error: any) {
      console.error("Error exporting notes:", error);
      toast({
        title: "Export failed",
        description: error.message || "An unknown error occurred",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const formatIcons = {
    json: <FileJson className="h-4 w-4 mr-2" />,
    csv: <FileCsv className="h-4 w-4 mr-2" />,
    text: <FileText className="h-4 w-4 mr-2" />
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle>Export Notes</CardTitle>
        <CardDescription>
          Export clinical notes in various formats
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Export Format</label>
            <Select value={selectedFormat} onValueChange={(value) => setSelectedFormat(value as ExportFormat)}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select format" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="json">
                  {formatIcons.json} JSON Format
                </SelectItem>
                <SelectItem value="csv">
                  {formatIcons.csv} CSV Format
                </SelectItem>
                <SelectItem value="text">
                  {formatIcons.text} Plain Text
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <Popover>
            <PopoverTrigger asChild>
              <Button className="w-full" variant="outline" onClick={handleExport} disabled={isExporting}>
                <Download className="h-4 w-4 mr-2" />
                {isExporting ? "Exporting..." : "Export Notes"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80">
              <div className="space-y-2">
                <h4 className="font-medium">About Export Formats</h4>
                <div className="text-sm space-y-1">
                  <p><strong>JSON:</strong> Full data structure, good for systems integration</p>
                  <p><strong>CSV:</strong> Spreadsheet-compatible format for data analysis</p>
                  <p><strong>Text:</strong> Simple readable format, easy to review</p>
                </div>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </CardContent>
    </Card>
  );
}
