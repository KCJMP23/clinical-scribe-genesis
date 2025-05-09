
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { NoteEditingForm } from "@/components/NoteEditingForm";
import { ClinicalEntityHighlighter } from "@/components/note-generation/ClinicalEntityHighlighter";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Brain, PenSquare } from "lucide-react";

interface Note {
  id: string;
  patient_id: string;
  type: string;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
}

interface NoteCardProps {
  note: Note;
  onEditNote: (note: Note) => void;
  onSaveNote: (noteId: string, content: string) => Promise<void>;
  editNoteId: string | null;
  selectedNoteId: string | null;
  extractedEntities: any[];
  onSelectNote: (noteId: string | null) => void;
}

export function NoteCard({
  note,
  onEditNote,
  onSaveNote,
  editNoteId,
  selectedNoteId,
  extractedEntities,
  onSelectNote
}: NoteCardProps) {
  const getNoteTypeStyle = (type: string) => {
    switch (type.toUpperCase()) {
      case 'SOAP':
      case 'SOAP NOTE':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'H&P':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'DISCHARGE':
      case 'DISCHARGE SUMMARY':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300';
      case 'RADIOLOGY':
      case 'RADIOLOGY REPORT':
        return 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300';
      case 'OPERATIVE':
      case 'OPERATIVE REPORT':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      case 'CONSULTATION':
      case 'CONSULTATION NOTE':
        return 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-300';
      case 'PROGRESS':
      case 'PROGRESS NOTE':
        return 'bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-300';
      case 'ECHOCARDIOGRAM':
      case 'ECHOCARDIOGRAM REPORT':
        return 'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
    }
  };

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'MMM d, yyyy');
    } catch (e) {
      return dateString;
    }
  };

  return (
    <Card key={note.id} className="overflow-hidden">
      <CardHeader className="py-3 flex flex-row items-center justify-between px-4">
        <div>
          <CardTitle className="text-lg">{note.title}</CardTitle>
          <div className="flex flex-wrap items-center gap-2 mt-1">
            <Badge variant="outline" className={cn("font-normal", getNoteTypeStyle(note.type))}>
              {note.type}
            </Badge>
            <span className="text-xs text-muted-foreground">
              {formatDate(note.created_at)}
            </span>
          </div>
        </div>
        
        <div className="flex gap-2">
          <Button 
            variant="ghost" 
            size="sm" 
            className="h-8 w-8 p-0"
            onClick={() => onSelectNote(selectedNoteId === note.id ? null : note.id)}
          >
            <Brain className="h-4 w-4" />
            <span className="sr-only">Analyze note</span>
          </Button>
          
          {editNoteId !== note.id && (
            <Button 
              variant="ghost" 
              size="sm" 
              className="h-8 w-8 p-0"
              onClick={() => onEditNote(note)}
            >
              <PenSquare className="h-4 w-4" />
              <span className="sr-only">Edit note</span>
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="px-4 py-3">
        {editNoteId === note.id ? (
          <NoteEditingForm
            noteId={note.id}
            originalContent={note.content}
            onSave={async (content) => {
              await onSaveNote(note.id, content);
            }}
            onCancel={() => onEditNote({ ...note, id: null as unknown as string })}
          />
        ) : (
          selectedNoteId === note.id && extractedEntities.length > 0 ? (
            <ClinicalEntityHighlighter 
              content={note.content}
              entities={extractedEntities}
            />
          ) : (
            <div className="whitespace-pre-line">{note.content}</div>
          )
        )}
      </CardContent>
    </Card>
  );
}
