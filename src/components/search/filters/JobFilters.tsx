
import { format } from "date-fns";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { CalendarIcon } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { FilterBadge } from "./FilterBadge";

interface JobFiltersProps {
  jobStatusFilter: string[];
  jobDateRange: [Date | undefined, Date | undefined];
  onJobStatusChange: (status: string) => void;
  onDateRangeChange: (range: [Date | undefined, Date | undefined]) => void;
}

export function JobFilters({
  jobStatusFilter,
  jobDateRange,
  onJobStatusChange,
  onDateRangeChange
}: JobFiltersProps) {
  const statusTypes = ["completed", "in_progress", "failed", "queued"];
  
  const formatStatus = (status: string) => {
    return status === "in_progress" ? "In Progress" : 
      status.charAt(0).toUpperCase() + status.slice(1);
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>Status</Label>
        <div className="flex flex-wrap gap-2">
          {statusTypes.map(status => (
            <FilterBadge 
              key={status}
              active={jobStatusFilter.includes(status)}
              label={formatStatus(status)}
              onClick={() => onJobStatusChange(status)}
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
                {jobDateRange[0] ? (
                  format(jobDateRange[0], "MMM d, yyyy")
                ) : (
                  <span className="text-muted-foreground">From</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={jobDateRange[0]}
                onSelect={(date) => onDateRangeChange([date, jobDateRange[1]])}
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
                {jobDateRange[1] ? (
                  format(jobDateRange[1], "MMM d, yyyy")
                ) : (
                  <span className="text-muted-foreground">To</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={jobDateRange[1]}
                onSelect={(date) => onDateRangeChange([jobDateRange[0], date])}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>
      </div>
    </div>
  );
}
