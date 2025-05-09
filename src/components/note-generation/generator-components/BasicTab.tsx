
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { NOTE_TYPES } from "@/components/note-generation/NoteTypeOptions";

interface BasicTabProps {
  selectedNoteType: string;
  onNoteTypeChange: (value: string) => void;
  useAdvancedOptions: boolean;
  onAdvancedOptionsChange: (value: boolean) => void;
  isGenerating: boolean;
  onGenerate: () => void;
}

export function BasicTab({
  selectedNoteType,
  onNoteTypeChange,
  useAdvancedOptions,
  onAdvancedOptionsChange,
  isGenerating,
  onGenerate
}: BasicTabProps) {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="note-type">Note Type</Label>
        <Select value={selectedNoteType} onValueChange={onNoteTypeChange}>
          <SelectTrigger id="note-type">
            <SelectValue placeholder="Select note type" />
          </SelectTrigger>
          <SelectContent>
            {NOTE_TYPES.map((type) => (
              <SelectItem key={type.id} value={type.id}>
                {type.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center space-x-2">
        <Switch
          id="advanced-options"
          checked={useAdvancedOptions}
          onCheckedChange={onAdvancedOptionsChange}
        />
        <Label htmlFor="advanced-options">Use advanced options</Label>
      </div>

      <Button
        onClick={onGenerate}
        disabled={!selectedNoteType || isGenerating}
        className="w-full"
      >
        {isGenerating ? "Generating..." : "Generate Note"}
      </Button>
    </div>
  );
}
