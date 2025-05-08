
import { useState } from "react";
import { format } from "date-fns";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { CalendarIcon } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { FilterBadge } from "./FilterBadge";

interface NoteFiltersProps {
  noteTypeFilter: string[];
  noteDateRange: [Date | undefined, Date | undefined];
  noteAuthorFilter: string;
  onNoteTypeChange: (type: string) => void;
  onDateRangeChange: (range: [Date | undefined, Date | undefined]) => void;
  onAuthorChange: (author: string) => void;
}

export function NoteFilters({
  noteTypeFilter,
  noteDateRange,
  noteAuthorFilter,
  onNoteTypeChange,
  onDateRangeChange,
  onAuthorChange
}: NoteFiltersProps) {
  const noteTypes = ["SOAP Note", "Progress Note", "H&P", "Discharge Summary", "Consultation Note"];

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>Note Type</Label>
        <div className="flex flex-wrap gap-2">
          {noteTypes.map(type => (
            <FilterBadge 
              key={type}
              active={noteTypeFilter.includes(type)}
              label={type}
              onClick={() => onNoteTypeChange(type)}
            />
          ))}
        </div>
      </div>
      
      <div className="space-y-2">
        <Label>Date Range</Label>
        <div className="grid grid-cols-2 gap-2">
          <Popover>
            <PopoverTrigger asChild>
              <Button 
                variant="outline"
                className="w-full justify-start text-left font-normal"
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {noteDateRange[0] ? (
                  format(noteDateRange[0], "MMM d, yyyy")
                ) : (
                  <span className="text-muted-foreground">From</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={noteDateRange[0]}
                onSelect={(date) => onDateRangeChange([date, noteDateRange[1]])}
                initialFocus
              />
            </PopoverContent>
          </Popover>
          
          <Popover>
            <PopoverTrigger asChild>
              <Button 
                variant="outline"
                className="w-full justify-start text-left font-normal"
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {noteDateRange[1] ? (
                  format(noteDateRange[1], "MMM d, yyyy")
                ) : (
                  <span className="text-muted-foreground">To</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={noteDateRange[1]}
                onSelect={(date) => onDateRangeChange([noteDateRange[0], date])}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="author">Author</Label>
        <Input 
          id="author"
          placeholder="Search by author..."
          value={noteAuthorFilter}
          onChange={(e) => onAuthorChange(e.target.value)}
        />
      </div>
    </div>
  );
}
