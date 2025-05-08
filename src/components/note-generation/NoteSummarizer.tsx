
import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ActionButton } from "@/components/ui/action-button";
import { LoadingState } from "@/components/ui/loading-state";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileText, Clock, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface NoteSummarizerProps {
  noteId?: string;
  noteContent?: string;
  patientId?: string;
  onSummaryGenerated?: (summary: string) => void;
}

export function NoteSummarizer({ noteId, noteContent, patientId, onSummaryGenerated }: NoteSummarizerProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [summaryLength, setSummaryLength] = useState<"brief" | "standard" | "detailed">("standard");
  const [summary, setSummary] = useState<string>("");
  const [sourceContent, setSourceContent] = useState<string>(noteContent || "");
  const { toast } = useToast();

  const fetchNoteContent = async () => {
    if (!noteId) return;
    
    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('medical_notes')
        .select('content')
        .eq('id', noteId)
        .single();
        
      if (error) throw error;
      
      if (data) {
        setSourceContent(data.content);
      }
    } catch (error: any) {
      console.error('Error fetching note:', error);
      toast({
        variant: "destructive",
        title: "Error fetching note",
        description: error.message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const generateSummary = async () => {
    if (!sourceContent) {
      toast({
        variant: "destructive",
        title: "No content to summarize",
        description: "Please provide note content for summarization.",
      });
      return;
    }
    
    try {
      setIsLoading(true);
      
      const { data, error } = await supabase.functions.invoke("summarize-note", {
        body: { 
          content: sourceContent,
          summaryType: summaryLength,
          patientId: patientId
        },
      });
      
      if (error) throw error;
      
      if (data.summary) {
        setSummary(data.summary);
        if (onSummaryGenerated) {
          onSummaryGenerated(data.summary);
        }
        
        toast({
          title: "Summary generated",
          description: "Clinical note has been summarized successfully.",
        });
      }
    } catch (error: any) {
      console.error("Error summarizing note:", error);
      toast({
        variant: "destructive",
        title: "Summarization failed",
        description: error.message || "An error occurred while summarizing the note.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  React.useEffect(() => {
    if (noteId && !sourceContent) {
      fetchNoteContent();
    }
  }, [noteId]);

  React.useEffect(() => {
    if (noteContent) {
      setSourceContent(noteContent);
    }
  }, [noteContent]);

  return (
    <Card className="shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-brand-bright-blue" />
          AI Note Summarization
        </CardTitle>
        <CardDescription>
          Generate a concise summary of clinical notes using AI
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!sourceContent && !isLoading ? (
          <div className="bg-muted/50 rounded-md p-4 text-center text-muted-foreground">
            No note content provided. Please select a note or paste content to summarize.
          </div>
        ) : isLoading && !summary ? (
          <div className="py-8">
            <LoadingState text="Analyzing note content..." />
          </div>
        ) : (
          <>
            {summary ? (
              <div className="space-y-2">
                <h3 className="font-medium text-sm text-muted-foreground">Generated Summary:</h3>
                <div className="bg-muted/30 rounded-md p-4 text-sm whitespace-pre-wrap">
                  {summary}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-medium text-sm">Summary Options:</h3>
                  
                  <div className="w-40">
                    <Select
                      value={summaryLength}
                      onValueChange={(value) => setSummaryLength(value as any)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Length" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="brief">Brief</SelectItem>
                        <SelectItem value="standard">Standard</SelectItem>
                        <SelectItem value="detailed">Detailed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div className="relative">
                  <div className="absolute top-2 right-2 bg-muted/70 px-2 py-1 rounded-md text-xs flex items-center gap-1 text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    <span>{sourceContent.length < 1000 ? "~10s" : sourceContent.length < 5000 ? "~30s" : "~60s"}</span>
                  </div>
                  <Textarea 
                    placeholder="Note content to summarize..."
                    value={sourceContent}
                    onChange={(e) => setSourceContent(e.target.value)}
                    className="min-h-[150px] resize-y"
                  />
                </div>
              </div>
            )}
          </>
        )}
      </CardContent>
      <CardFooter className="justify-end">
        {summary ? (
          <ActionButton
            color="secondary"
            onClick={() => setSummary("")}
          >
            Generate New Summary
          </ActionButton>
        ) : (
          <ActionButton 
            onClick={generateSummary} 
            isLoading={isLoading}
            loadingText="Generating..."
            icon={<Sparkles className="h-4 w-4" />}
            disabled={!sourceContent || isLoading}
          >
            Generate Summary
          </ActionButton>
        )}
      </CardFooter>
    </Card>
  );
}
