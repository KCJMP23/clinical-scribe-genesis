
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, Plus } from "lucide-react";

interface EmptyNotesProps {
  onGenerateNote: () => void;
}

export function EmptyNotes({ onGenerateNote }: EmptyNotesProps) {
  return (
    <Card>
      <CardContent className="py-8 flex justify-center items-center flex-col">
        <FileText className="h-12 w-12 text-muted-foreground mb-3" />
        <p className="text-muted-foreground text-center">
          No notes found for this patient.
        </p>
        <Button 
          variant="outline" 
          size="sm" 
          className="mt-4"
          onClick={onGenerateNote}
        >
          <Plus className="mr-1.5 h-4 w-4" />
          Generate a Note
        </Button>
      </CardContent>
    </Card>
  );
}
