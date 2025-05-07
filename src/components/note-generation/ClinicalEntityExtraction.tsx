
import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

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
              'Extract Clinical Entities'
            )}
          </Button>

          {Object.keys(entityCategories).length > 0 && (
            <div className="space-y-4">
              <h3 className="text-sm font-medium mb-2">Extracted Entities</h3>
              
              {Object.entries(entityCategories).map(([category, entitiesList]) => (
                <div key={category} className="space-y-2">
                  <h4 className="text-xs font-medium text-muted-foreground">{category}</h4>
                  <div className="flex flex-wrap gap-2">
                    {entitiesList.map((entity, idx) => (
                      <Badge key={`${entity.word}-${idx}`} className={getEntityColor(category)} variant="outline">
                        {entity.word}
                      </Badge>
                    ))}
                  </div>
                </div>
              ))}

              <div className="text-xs text-muted-foreground mt-4">
                <p>Entity types: PROBLEM (medical conditions), TEST (diagnostic procedures), TREATMENT (therapies), ANATOMY (body parts), etc.</p>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
