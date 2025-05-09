
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { FileJson, List, Sparkles, Maximize2 } from "lucide-react";
import { renderResourceByType } from './renderers/ResourceRenderers';
import { ResourceDialog } from './ResourceDialog';

interface ResourceDetailsProps {
  resourceDetails: any | null;
  resourceFormat: 'rendered' | 'json';
  onFormatChange: (format: 'rendered' | 'json') => void;
}

export function ResourceDetails({ 
  resourceDetails, 
  resourceFormat, 
  onFormatChange 
}: ResourceDetailsProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  const renderContent = () => {
    if (!resourceDetails) {
      return (
        <div className="flex flex-col items-center justify-center h-full text-center p-4">
          <Sparkles className="h-8 w-8 text-muted-foreground mb-2" />
          <p className="text-sm text-muted-foreground">
            Select a resource from the list to view its details
          </p>
        </div>
      );
    }

    if (resourceFormat === 'json') {
      return (
        <pre className="bg-slate-100 dark:bg-slate-800 p-4 rounded-md overflow-auto text-xs font-mono">
          {JSON.stringify(resourceDetails, null, 2)}
        </pre>
      );
    }

    return (
      <div className="space-y-6">
        {renderResourceByType(resourceDetails)}
      </div>
    );
  };

  return (
    <>
      <Card className="flex-1 border shadow-sm">
        <CardHeader className="p-3">
          <CardTitle className="text-sm flex justify-between items-center">
            <span>Resource Details</span>
            <div className="flex items-center space-x-1">
              <Button 
                size="sm" 
                variant={resourceFormat === 'rendered' ? 'default' : 'outline'} 
                className="h-7 text-xs"
                onClick={() => onFormatChange('rendered')}
              >
                <List className="h-3.5 w-3.5 mr-1" />
                Rendered
              </Button>
              <Button 
                size="sm" 
                variant={resourceFormat === 'json' ? 'default' : 'outline'} 
                className="h-7 text-xs"
                onClick={() => onFormatChange('json')}
              >
                <FileJson className="h-3.5 w-3.5 mr-1" />
                JSON
              </Button>
              {resourceDetails && (
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="h-7 text-xs"
                  onClick={() => setIsDialogOpen(true)}
                >
                  <Maximize2 className="h-3.5 w-3.5 mr-1" />
                  Expand
                </Button>
              )}
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-3">
          <ScrollArea className="h-[315px]">
            {renderContent()}
          </ScrollArea>
        </CardContent>
      </Card>
      
      {resourceDetails && (
        <ResourceDialog
          isOpen={isDialogOpen}
          onOpenChange={setIsDialogOpen}
          resourceDetails={resourceDetails}
        />
      )}
    </>
  );
}
