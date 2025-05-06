
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Brain, Save, RefreshCw } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { useNoteMemory } from "@/hooks/useNoteMemory";
import { useAuth } from "@/contexts/AuthContext";

interface NoteEditingFormProps {
  noteId: string;
  originalContent: string;
  onSave: (editedContent: string) => Promise<void>;
  onCancel: () => void;
}

export function NoteEditingForm({ noteId, originalContent, onSave, onCancel }: NoteEditingFormProps) {
  const [editedContent, setEditedContent] = useState(originalContent);
  const [editReason, setEditReason] = useState("");
  const [useAiLearning, setUseAiLearning] = useState(true);
  const [isApplyingEnhancement, setIsApplyingEnhancement] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  const { toast } = useToast();
  const { user } = useAuth();
  const { recordNoteEdit, applyLearningToNote } = useNoteMemory();
  
  const handleSave = async () => {
    if (!user) {
      toast({
        variant: "destructive",
        title: "Authentication required",
        description: "You must be logged in to save edits"
      });
      return;
    }
    
    try {
      setIsSaving(true);
      
      // First save the edit via the parent component
      await onSave(editedContent);
      
      // Then record the edit for ML learning
      await recordNoteEdit(
        noteId,
        originalContent,
        editedContent,
        user.id,
        editReason
      );
      
      toast({
        title: "Edit saved",
        description: "Your changes were saved successfully"
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error saving edit",
        description: error.message || "An error occurred"
      });
    } finally {
      setIsSaving(false);
    }
  };
  
  const handleApplyLearning = async () => {
    if (!user) {
      toast({
        variant: "destructive",
        title: "Authentication required",
        description: "You must be logged in to use AI enhancements"
      });
      return;
    }
    
    try {
      setIsApplyingEnhancement(true);
      
      const { enhancedContent, appliedPatterns } = await applyLearningToNote(editedContent, user.id);
      
      if (appliedPatterns > 0) {
        setEditedContent(enhancedContent);
        toast({
          title: "Note enhanced",
          description: `Applied ${appliedPatterns} learned patterns to your note`
        });
      } else {
        toast({
          title: "No enhancements applied",
          description: "No applicable patterns were found for this note"
        });
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Enhancement error",
        description: error.message || "An error occurred"
      });
    } finally {
      setIsApplyingEnhancement(false);
    }
  };
  
  return (
    <div className="space-y-4">
      {useAiLearning && (
        <Card className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800">
          <CardHeader className="py-3 px-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-blue-800 dark:text-blue-300 flex items-center">
                <Brain className="h-4 w-4 mr-2" />
                AI Learning System
              </CardTitle>
              <Badge variant="outline" className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">
                Beta
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="py-2 px-4">
            <div className="text-sm text-blue-700 dark:text-blue-400">
              <p>The AI learning system adapts to your editing style. Each edit helps train the system to automatically apply your preferences to future notes.</p>
              <div className="flex justify-end mt-2">
                <Button 
                  size="sm"
                  variant="outline"
                  className="bg-white dark:bg-blue-900"
                  disabled={isApplyingEnhancement}
                  onClick={handleApplyLearning}
                >
                  {isApplyingEnhancement ? (
                    <>
                      <RefreshCw className="mr-2 h-3 w-3 animate-spin" />
                      Enhancing...
                    </>
                  ) : (
                    <>
                      <Brain className="mr-2 h-3 w-3" />
                      Auto-Enhance
                    </>
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
      
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="content" className="text-base font-medium">
            Edit Note
          </Label>
          <div className="flex items-center space-x-2">
            <Label htmlFor="ai-learning" className="text-sm">
              AI Learning
            </Label>
            <Switch
              id="ai-learning"
              checked={useAiLearning}
              onCheckedChange={setUseAiLearning}
            />
          </div>
        </div>
        <Textarea
          id="content"
          value={editedContent}
          onChange={(e) => setEditedContent(e.target.value)}
          className="min-h-[300px] font-mono text-sm"
        />
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="edit-reason" className="text-sm">
          Reason for edit (optional)
        </Label>
        <Input
          id="edit-reason"
          value={editReason}
          onChange={(e) => setEditReason(e.target.value)}
          placeholder="E.g., Corrected patient history, Added more details..."
        />
      </div>
      
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button onClick={handleSave} disabled={isSaving}>
          {isSaving ? (
            <>
              <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              Save Changes
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
