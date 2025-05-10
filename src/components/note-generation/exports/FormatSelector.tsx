
import React from "react";
import { Badge } from "@/components/ui/badge";
import { FileJson, FileDown, FileText } from "lucide-react";

interface FormatSelectorProps {
  exportFormat: string;
  setExportFormat: (format: string) => void;
}

export function FormatSelector({ exportFormat, setExportFormat }: FormatSelectorProps) {
  return (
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
  );
}
