
import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Loader2, Search, Download, Copy, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface ClinicalEntityExtractionProps {
  noteId: string;
  noteContent?: string;
  onEntitiesExtracted?: (entities: Entity[]) => void;
}

interface Entity {
  entity: string;
  word: string;
  score: number;
  index: number;
  start: number;
  end: number;
}

export function ClinicalEntityExtraction({ 
  noteId, 
  noteContent, 
  onEntitiesExtracted 
}: ClinicalEntityExtractionProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [noteText, setNoteText] = useState<string>(noteContent || '');
  const [entities, setEntities] = useState<Entity[]>([]);
  const [entityCategories, setEntityCategories] = useState<Record<string, Entity[]>>({});
  const [activeTab, setActiveTab] = useState<string>("entities");
  const { toast } = useToast();

  // Fetch note content if not provided
  useEffect(() => {
    if (noteContent) {
      setNoteText(noteContent);
      return;
    }
    
    const fetchNoteContent = async () => {
      try {
        const { data, error } = await supabase
          .from('medical_notes')
          .select('content')
          .eq('id', noteId)
          .single();
          
        if (error) throw error;
        if (data) setNoteText(data.content);
      } catch (error) {
        console.error('Error fetching note content:', error);
      }
    };
    
    fetchNoteContent();
  }, [noteId, noteContent]);

  const extractEntities = async () => {
    if (!noteText) return;
    
    setIsLoading(true);
    
    try {
      const { data, error } = await supabase.functions.invoke("extract-clinical-entities", {
        body: { text: noteText },
      });

      if (error) throw new Error(error.message);
      
      // Process and format the entities
      if (data.entities && Array.isArray(data.entities)) {
        setEntities(data.entities);
        
        // Pass entities to parent component if callback is provided
        if (onEntitiesExtracted) {
          onEntitiesExtracted(data.entities);
        }
        
        // Organize entities by category
        const categorized: Record<string, Entity[]> = {};
        data.entities.forEach((entity: Entity) => {
          if (!categorized[entity.entity]) {
            categorized[entity.entity] = [];
          }
          categorized[entity.entity].push(entity);
        });
        
        setEntityCategories(categorized);
      }
      
      toast({
        title: "Entity extraction complete",
        description: `Found ${data.entities?.length || 0} clinical entities.`,
      });
    } catch (error: any) {
      console.error("Error extracting entities:", error);
      toast({
        title: "Entity extraction failed",
        description: error.message || "An unknown error occurred",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getEntityColor = (type: string): string => {
    const colorMap: Record<string, string> = {
      'PROBLEM': 'bg-red-100 text-red-800',
      'TEST': 'bg-blue-100 text-blue-800',
      'TREATMENT': 'bg-green-100 text-green-800',
      'ANATOMY': 'bg-yellow-100 text-yellow-800',
      'MEDICATION': 'bg-purple-100 text-purple-800',
      'PROCEDURE': 'bg-indigo-100 text-indigo-800',
      'DEVICE': 'bg-pink-100 text-pink-800',
    };
    
    return colorMap[type] || 'bg-gray-100 text-gray-800';
  };

  const handleCopyEntities = () => {
    if (entities.length === 0) return;
    
    const copyText = Object.keys(entityCategories).map(category => {
      const items = entityCategories[category].map(e => e.word).join(', ');
      return `${category}: ${items}`;
    }).join('\n');
    
    navigator.clipboard.writeText(copyText);
    
    toast({
      title: "Copied to clipboard",
      description: "Entity extraction results copied",
    });
  };

  const handleDownloadJson = () => {
    if (entities.length === 0) return;
    
    const dataStr = JSON.stringify({ entities }, null, 2);
    const dataUri = `data:application/json;charset=utf-8,${encodeURIComponent(dataStr)}`;
    
    const link = document.createElement('a');
    link.setAttribute('href', dataUri);
    link.setAttribute('download', `clinical-entities-${noteId}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Clinical Entity Extraction</CardTitle>
        <CardDescription>
          Extract clinical entities from this note using NLP
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-4">
          <Button
            onClick={extractEntities}
            disabled={isLoading || !noteText}
            className="w-full"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Analyzing note...
              </>
            ) : (
              <>
                <Search className="mr-2 h-4 w-4" />
                Extract Clinical Entities
              </>
            )}
          </Button>

          {Object.keys(entityCategories).length > 0 && (
            <div className="space-y-4">
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="w-full">
                  <TabsTrigger value="entities" className="flex-1">By Category</TabsTrigger>
                  <TabsTrigger value="table" className="flex-1">Table View</TabsTrigger>
                </TabsList>
                
                <TabsContent value="entities" className="space-y-4 pt-2">
                  <h3 className="text-sm font-medium mb-2">Extracted Entities</h3>
                  
                  {Object.entries(entityCategories).map(([category, entitiesList]) => (
                    <div key={category} className="space-y-2">
                      <h4 className="text-xs font-medium text-muted-foreground flex items-center">
                        {category}
                        <Badge className="ml-2 text-xs" variant="outline">
                          {entitiesList.length}
                        </Badge>
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {entitiesList.map((entity, idx) => (
                          <TooltipProvider key={`${entity.word}-${idx}`}>
                            <Tooltip>
                              <TooltipTrigger>
                                <Badge className={getEntityColor(category)} variant="outline">
                                  {entity.word}
                                </Badge>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p className="text-xs">Confidence: {Math.round(entity.score * 100)}%</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        ))}
                      </div>
                    </div>
                  ))}
                </TabsContent>
                
                <TabsContent value="table" className="pt-2">
                  <div className="max-h-[350px] overflow-y-auto border rounded-md">
                    <table className="w-full text-sm">
                      <thead className="border-b bg-muted/50 sticky top-0">
                        <tr>
                          <th className="text-left p-2 pl-3">Entity</th>
                          <th className="text-left p-2">Type</th>
                          <th className="text-right p-2 pr-3">Confidence</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {entities.map((entity, idx) => (
                          <tr key={`entity-row-${idx}`} className="hover:bg-muted/30">
                            <td className="p-2 pl-3">{entity.word}</td>
                            <td className="p-2">
                              <Badge className={getEntityColor(entity.entity)} variant="outline">
                                {entity.entity}
                              </Badge>
                            </td>
                            <td className="p-2 pr-3 text-right">{Math.round(entity.score * 100)}%</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </TabsContent>
              </Tabs>
              
              <div className="flex justify-end gap-2 pt-2">
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button size="sm" variant="outline" onClick={handleCopyEntities}>
                        <Copy className="h-4 w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="text-xs">Copy entities to clipboard</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
                
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button size="sm" variant="outline" onClick={handleDownloadJson}>
                        <Download className="h-4 w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="text-xs">Download as JSON</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
            </div>
          )}
        </div>
      </CardContent>
      <CardFooter className="flex justify-between border-t pt-3 pb-1">
        <div className="text-xs text-muted-foreground">
          <p>Powered by AI</p>
        </div>
        <div className="text-xs text-muted-foreground">
          <FileText className="h-3 w-3 inline mr-1" />
          {entities.length} entities
        </div>
      </CardFooter>
    </Card>
  );
}
