
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, FileJson } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { getMockResourceDetails } from './mock/MockFhirData';
import { ResourceList } from './ResourceList';
import { ResourceDetails } from './ResourceDetails';
import { ResourceDialog } from './ResourceDialog';

interface FhirResourceExplorerProps {
  patientId?: string;
  resourceType?: string;
  initialResource?: any;
  standalone?: boolean;
}

export function FhirResourceExplorer({ 
  patientId, 
  resourceType = 'Patient',
  initialResource,
  standalone = true
}: FhirResourceExplorerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedResource, setSelectedResource] = useState<any>(initialResource || null);
  const [resourceFormat, setResourceFormat] = useState<'json' | 'rendered'>('rendered');
  const [resourceDetails, setResourceDetails] = useState<null | any>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const { toast } = useToast();

  // Handle resource selection
  const handleResourceClick = (resource: any) => {
    setSelectedResource(resource);
    
    // Fetch resource details mock
    const mockResourceDetails = getMockResourceDetails(resource.resourceType, resource.id, patientId);
    setResourceDetails(mockResourceDetails);
  };

  // View resource details in modal
  const handleViewDetails = () => {
    if (resourceDetails) {
      setIsDetailsOpen(true);
    }
  };

  // Copy resource JSON to clipboard
  const handleCopyJson = () => {
    if (resourceDetails) {
      navigator.clipboard.writeText(JSON.stringify(resourceDetails, null, 2));
      toast({
        title: "JSON copied",
        description: "The resource JSON has been copied to your clipboard"
      });
    }
  };

  // If not in standalone mode, return null or a simple component
  if (!standalone) {
    return null; // or return a simplified version
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>FHIR Resource Explorer</CardTitle>
        <CardDescription>
          Browse and inspect FHIR resources
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col space-y-4">
          <div className="flex space-x-2">
            <div className="relative flex-grow">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input 
                className="pl-8"
                placeholder="Search resources..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Button variant="outline" onClick={() => setSearchQuery('')}>
              Clear
            </Button>
          </div>
          
          <div className="flex flex-col md:flex-row gap-4 h-[400px]">
            {/* Resource list */}
            <ResourceList
              searchQuery={searchQuery}
              patientId={patientId}
              onSelectResource={handleResourceClick}
              selectedResourceId={selectedResource?.id}
            />
            
            {/* Resource details */}
            <ResourceDetails
              resourceDetails={resourceDetails}
              resourceFormat={resourceFormat}
              onFormatChange={setResourceFormat}
            />
          </div>
          
          {selectedResource && (
            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={handleCopyJson}>
                <FileJson className="h-4 w-4 mr-2" />
                Copy JSON
              </Button>
              <Button onClick={handleViewDetails}>
                View Full Resource
              </Button>
            </div>
          )}
        </div>
      </CardContent>
      
      {/* Resource details modal */}
      <ResourceDialog 
        isOpen={isDetailsOpen}
        onOpenChange={setIsDetailsOpen}
        resourceDetails={resourceDetails}
      />
    </Card>
  );
}
