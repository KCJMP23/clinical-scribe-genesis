
import { Card, CardContent } from "@/components/ui/card";
import { FileText } from "lucide-react";

interface EmptyNoteStateProps {
  hasTemplate: boolean;
}

export function EmptyNoteState({ hasTemplate }: EmptyNoteStateProps) {
  if (!hasTemplate) return null;
  
  return (
    <Card>
      <CardContent className="py-8 flex justify-center items-center flex-col">
        <FileText className="h-12 w-12 text-muted-foreground mb-3" />
        <p className="text-muted-foreground text-center">
          Select a template to generate a note based on the patient's data.
        </p>
      </CardContent>
    </Card>
  );
}
