
import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface SaveFilterFormProps {
  filterName: string;
  onFilterNameChange: (name: string) => void;
  onSave: () => void;
}

export function SaveFilterForm({ 
  filterName,
  onFilterNameChange,
  onSave
}: SaveFilterFormProps) {
  return (
    <div className="space-y-2 pt-2">
      <Label htmlFor="filterName">Filter Name</Label>
      <div className="flex space-x-2">
        <Input
          id="filterName"
          placeholder="Enter name for this filter"
          value={filterName}
          onChange={(e) => onFilterNameChange(e.target.value)}
        />
        <Button 
          size="sm" 
          onClick={onSave}
          disabled={!filterName.trim()}
        >
          Save
        </Button>
      </div>
    </div>
  );
}
