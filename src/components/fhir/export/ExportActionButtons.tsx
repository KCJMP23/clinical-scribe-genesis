
import React from 'react';
import { Button } from '@/components/ui/button';
import { Loader2, Send, Download } from 'lucide-react';

interface ExportActionButtonsProps {
  isExporting: boolean;
  isDownloading: boolean;
  isConnected: boolean;
  onExport: () => void;
  onDownload: () => void;
}

export function ExportActionButtons({
  isExporting,
  isDownloading,
  isConnected,
  onExport,
  onDownload
}: ExportActionButtonsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        onClick={onExport}
        disabled={isExporting || !isConnected}
        className="flex-1"
      >
        {isExporting ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Exporting...
          </>
        ) : (
          <>
            <Send className="mr-2 h-4 w-4" />
            Export to Server
          </>
        )}
      </Button>
      
      <Button
        onClick={onDownload}
        disabled={isDownloading}
        variant="outline"
        className="flex-1"
      >
        {isDownloading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Downloading...
          </>
        ) : (
          <>
            <Download className="mr-2 h-4 w-4" />
            Download FHIR Bundle
          </>
        )}
      </Button>
    </div>
  );
}
