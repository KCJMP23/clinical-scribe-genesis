
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { getMockResourcesList } from './mock/MockFhirData';

interface ResourceListProps {
  searchQuery: string;
  patientId?: string;
  onSelectResource: (resource: any) => void;
  selectedResourceId?: string;
}

export function ResourceList({ 
  searchQuery, 
  patientId, 
  onSelectResource, 
  selectedResourceId 
}: ResourceListProps) {
  const [resources, setResources] = useState<any[]>([]);
  
  // Initialize and filter resources based on search query
  useEffect(() => {
    const mockResourcesList = getMockResourcesList(patientId);
    
    if (searchQuery.trim() === '') {
      setResources(mockResourcesList);
      return;
    }

    const filteredResources = mockResourcesList.filter(resource => 
      resource.display.toLowerCase().includes(searchQuery.toLowerCase()) ||
      resource.resourceType.toLowerCase().includes(searchQuery.toLowerCase()) ||
      resource.id.toLowerCase().includes(searchQuery.toLowerCase())
    );
    
    setResources(filteredResources);
  }, [searchQuery, patientId]);

  return (
    <Card className="flex-1 border shadow-sm">
      <CardHeader className="p-3">
        <CardTitle className="text-sm">Resources</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-[330px]">
          <div className="divide-y">
            {resources.map((resource, index) => (
              <div 
                key={index}
                className={`p-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 
                  ${selectedResourceId === resource.id ? 'bg-slate-100 dark:bg-slate-800' : ''}`}
                onClick={() => onSelectResource(resource)}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <Badge variant="outline" className="mb-1">
                      {resource.resourceType}
                    </Badge>
                    <p className="text-sm font-medium">{resource.display}</p>
                    <p className="text-xs text-muted-foreground">{resource.id}</p>
                  </div>
                  <Button variant="ghost" size="sm">
                    View
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
