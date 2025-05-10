
import React from 'react';
import { CheckCircle, AlertTriangle } from 'lucide-react';

interface ExportStatusMessageProps {
  status: 'idle' | 'success' | 'error';
  message: string;
}

export function ExportStatusMessage({
  status,
  message
}: ExportStatusMessageProps) {
  if (status === 'idle') return null;
  
  return (
    <div className={`p-3 rounded-md ${
      status === 'success' 
        ? 'bg-green-50 text-green-700' 
        : 'bg-red-50 text-red-700'
    }`}>
      <div className="flex items-center gap-2">
        {status === 'success' 
          ? <CheckCircle className="h-4 w-4" /> 
          : <AlertTriangle className="h-4 w-4" />
        }
        <p className="text-sm font-medium">{message}</p>
      </div>
    </div>
  );
}
