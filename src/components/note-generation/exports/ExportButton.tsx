
import React from "react";
import { Button } from "@/components/ui/button";
import { FileJson, FileDown, FileText, Loader2 } from "lucide-react";

interface ExportButtonProps {
  isExporting: boolean;
  exportFormat: string;
  onClick: () => void;
}

export function ExportButton({ isExporting, exportFormat, onClick }: ExportButtonProps) {
  const getFormatIcon = () => {
    switch (exportFormat) {
      case 'json': return <FileJson className="h-4 w-4 mr-2" />;
      case 'csv': return <FileDown className="h-4 w-4 mr-2" />; 
      case 'text': return <FileText className="h-4 w-4 mr-2" />;
      default: return <FileJson className="h-4 w-4 mr-2" />;
    }
  };

  return (
    <Button 
      onClick={onClick}
      disabled={isExporting}
      className="w-full"
    >
      {isExporting ? (
        <>
          <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Exporting...
        </>
      ) : (
        <>
          {getFormatIcon()} Export Notes
        </>
      )}
    </Button>
  );
}
