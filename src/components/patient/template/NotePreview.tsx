
import { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Save } from "lucide-react";

interface NotePreviewProps {
  noteContent: string;
  isSaving: boolean;
  onSave: () => void;
}

export function NotePreview({ noteContent, isSaving, onSave }: NotePreviewProps) {
  if (!noteContent) return null;
  
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Generated Note</CardTitle>
        <Button 
          onClick={onSave}
          disabled={isSaving}
          size="sm"
        >
          {isSaving ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              Save Note
            </>
          )}
        </Button>
      </CardHeader>
      <CardContent>
        <div className="border rounded-md p-4 min-h-[400px] whitespace-pre-line">
          {noteContent}
        </div>
      </CardContent>
    </Card>
  );
}
