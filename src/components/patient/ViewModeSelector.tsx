
import { Button } from "@/components/ui/button";
import { FileText, ClipboardList, FileJson, Database, Layout } from "lucide-react";

interface ViewModeSelectorProps {
  viewMode: 'traditional' | 'tabular' | 'fhir' | 'bigquery' | 'template';
  setViewMode: (mode: 'traditional' | 'tabular' | 'fhir' | 'bigquery' | 'template') => void;
}

export function ViewModeSelector({ viewMode, setViewMode }: ViewModeSelectorProps) {
  return (
    <div className="mb-6">
      <div className="flex flex-wrap gap-2 p-2 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm">
        <Button 
          variant={viewMode === 'traditional' ? 'default' : 'outline'}
          onClick={() => setViewMode('traditional')}
          className="flex-1"
        >
          <FileText className="mr-2 h-4 w-4" />
          Traditional View
        </Button>
        <Button 
          variant={viewMode === 'tabular' ? 'default' : 'outline'}
          onClick={() => setViewMode('tabular')}
          className="flex-1"
        >
          <ClipboardList className="mr-2 h-4 w-4" />
          Tabular View
        </Button>
        <Button 
          variant={viewMode === 'template' ? 'default' : 'outline'}
          onClick={() => setViewMode('template')}
          className="flex-1"
        >
          <Layout className="mr-2 h-4 w-4" />
          Template View
        </Button>
        <Button 
          variant={viewMode === 'fhir' ? 'default' : 'outline'}
          onClick={() => setViewMode('fhir')}
          className="flex-1"
        >
          <FileJson className="mr-2 h-4 w-4" />
          FHIR View
        </Button>
        <Button 
          variant={viewMode === 'bigquery' ? 'default' : 'outline'}
          onClick={() => setViewMode('bigquery')}
          className="flex-1"
        >
          <Database className="mr-2 h-4 w-4" />
          BigQuery
        </Button>
      </div>
    </div>
  );
}
