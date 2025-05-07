
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { NOTE_TYPES } from "../NoteTypeOptions";

interface BasicNoteTabProps {
  selectedNoteType: string;
  onNoteTypeChange: (value: string) => void;
  useAdvancedOptions: boolean;
  onAdvancedOptionsChange: (value: boolean) => void;
  isGenerating: boolean;
  onGenerate: () => void;
}

export function BasicNoteTab({
  selectedNoteType,
  onNoteTypeChange,
  useAdvancedOptions,
  onAdvancedOptionsChange,
  isGenerating,
  onGenerate
}: BasicNoteTabProps) {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <label className="block text-sm font-medium mb-1">Note Type</label>
        <Select value={selectedNoteType} onValueChange={onNoteTypeChange}>
          <SelectTrigger className="w-full">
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

      <div className="flex items-center space-x-2 pt-2">
        <Switch
          id="advanced-options"
          checked={useAdvancedOptions}
          onCheckedChange={onAdvancedOptionsChange}
        />
        <Label htmlFor="advanced-options">Use advanced options</Label>
      </div>

      <Button 
        onClick={onGenerate} 
        disabled={isGenerating || !selectedNoteType}
        className="w-full mt-2"
      >
        {isGenerating ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Generating...
          </>
        ) : (
          'Generate Note'
        )}
      </Button>
    </div>
  );
}
