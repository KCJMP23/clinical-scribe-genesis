
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { 
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Calendar } from "@/components/ui/calendar";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { Filter, CalendarIcon, Save, Share } from "lucide-react";
import { AdvancedFilter } from "@/types/collaboration";

interface AdvancedSearchProps {
  onSearch: (filters: any) => void;
  onSaveFilter?: (filter: Partial<AdvancedFilter>) => void;
  savedFilters?: AdvancedFilter[];
  onLoadFilter?: (filter: AdvancedFilter) => void;
  filterType: 'patient' | 'note' | 'job';
}

export function AdvancedSearch({
  onSearch,
  onSaveFilter,
  savedFilters = [],
  onLoadFilter,
  filterType
}: AdvancedSearchProps) {
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filterName, setFilterName] = useState("");
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  
  // Patient filters
  const [genderFilter, setGenderFilter] = useState<string[]>([]);
  const [ageRange, setAgeRange] = useState<[number, number]>([0, 100]);
  const [mrnFilter, setMrnFilter] = useState("");
  const [conditionFilter, setConditionFilter] = useState<string[]>([]);
  
  // Note filters
  const [noteTypeFilter, setNoteTypeFilter] = useState<string[]>([]);
  const [noteDateRange, setNoteDateRange] = useState<[Date | undefined, Date | undefined]>([undefined, undefined]);
  const [noteAuthorFilter, setNoteAuthorFilter] = useState("");
  
  // Job filters
  const [jobStatusFilter, setJobStatusFilter] = useState<string[]>([]);
  const [jobDateRange, setJobDateRange] = useState<[Date | undefined, Date | undefined]>([undefined, undefined]);
  
  const handleSearch = () => {
    const filters: any = {};
    
    if (filterType === 'patient') {
      if (genderFilter.length > 0) filters.gender = genderFilter;
      if (ageRange[0] !== 0 || ageRange[1] !== 100) filters.ageRange = ageRange;
      if (mrnFilter) filters.mrn = mrnFilter;
      if (conditionFilter.length > 0) filters.conditions = conditionFilter;
    }
    
    if (filterType === 'note') {
      if (noteTypeFilter.length > 0) filters.types = noteTypeFilter;
      if (noteDateRange[0] || noteDateRange[1]) {
        filters.dateRange = [
          noteDateRange[0] ? format(noteDateRange[0], 'yyyy-MM-dd') : undefined,
          noteDateRange[1] ? format(noteDateRange[1], 'yyyy-MM-dd') : undefined
        ];
      }
      if (noteAuthorFilter) filters.author = noteAuthorFilter;
    }
    
    if (filterType === 'job') {
      if (jobStatusFilter.length > 0) filters.status = jobStatusFilter;
      if (jobDateRange[0] || jobDateRange[1]) {
        filters.dateRange = [
          jobDateRange[0] ? format(jobDateRange[0], 'yyyy-MM-dd') : undefined,
          jobDateRange[1] ? format(jobDateRange[1], 'yyyy-MM-dd') : undefined
        ];
      }
    }
    
    onSearch(filters);
    setIsFilterOpen(false);
  };
  
  const handleSaveFilter = () => {
    if (!filterName.trim()) return;
    
    const filter: Partial<AdvancedFilter> = {
      name: filterName,
    };
    
    if (filterType === 'patient') {
      filter.patientFilter = {
        gender: genderFilter.length > 0 ? genderFilter : undefined,
        ageRange: ageRange[0] !== 0 || ageRange[1] !== 100 ? ageRange : undefined,
        mrn: mrnFilter || undefined,
        conditions: conditionFilter.length > 0 ? conditionFilter : undefined
      };
    }
    
    if (filterType === 'note') {
      filter.noteFilter = {
        types: noteTypeFilter.length > 0 ? noteTypeFilter : undefined,
        dateRange: noteDateRange[0] || noteDateRange[1] ? [
          noteDateRange[0] ? format(noteDateRange[0], 'yyyy-MM-dd') : '',
          noteDateRange[1] ? format(noteDateRange[1], 'yyyy-MM-dd') : ''
        ] : undefined,
        author: noteAuthorFilter || undefined
      };
    }
    
    if (filterType === 'job') {
      filter.jobFilter = {
        status: jobStatusFilter.length > 0 ? jobStatusFilter : undefined,
        dateRange: jobDateRange[0] || jobDateRange[1] ? [
          jobDateRange[0] ? format(jobDateRange[0], 'yyyy-MM-dd') : '',
          jobDateRange[1] ? format(jobDateRange[1], 'yyyy-MM-dd') : ''
        ] : undefined
      };
    }
    
    if (onSaveFilter) {
      onSaveFilter(filter);
    }
    
    setFilterName("");
    setShowSaveDialog(false);
  };
  
  const handleLoadFilter = (filter: AdvancedFilter) => {
    // Reset all filters first
    setGenderFilter([]);
    setAgeRange([0, 100]);
    setMrnFilter("");
    setConditionFilter([]);
    setNoteTypeFilter([]);
    setNoteDateRange([undefined, undefined]);
    setNoteAuthorFilter("");
    setJobStatusFilter([]);
    setJobDateRange([undefined, undefined]);
    
    // Then apply selected filter
    if (filter.patientFilter) {
      if (filter.patientFilter.gender) setGenderFilter(filter.patientFilter.gender);
      if (filter.patientFilter.ageRange) setAgeRange(filter.patientFilter.ageRange);
      if (filter.patientFilter.mrn) setMrnFilter(filter.patientFilter.mrn);
      if (filter.patientFilter.conditions) setConditionFilter(filter.patientFilter.conditions);
    }
    
    if (filter.noteFilter) {
      if (filter.noteFilter.types) setNoteTypeFilter(filter.noteFilter.types);
      if (filter.noteFilter.dateRange) {
        setNoteDateRange([
          filter.noteFilter.dateRange[0] ? new Date(filter.noteFilter.dateRange[0]) : undefined,
          filter.noteFilter.dateRange[1] ? new Date(filter.noteFilter.dateRange[1]) : undefined
        ]);
      }
      if (filter.noteFilter.author) setNoteAuthorFilter(filter.noteFilter.author);
    }
    
    if (filter.jobFilter) {
      if (filter.jobFilter.status) setJobStatusFilter(filter.jobFilter.status);
      if (filter.jobFilter.dateRange) {
        setJobDateRange([
          filter.jobFilter.dateRange[0] ? new Date(filter.jobFilter.dateRange[0]) : undefined,
          filter.jobFilter.dateRange[1] ? new Date(filter.jobFilter.dateRange[1]) : undefined
        ]);
      }
    }
    
    if (onLoadFilter) {
      onLoadFilter(filter);
    }
  };
  
  const handleToggleGender = (gender: string) => {
    if (genderFilter.includes(gender)) {
      setGenderFilter(genderFilter.filter(g => g !== gender));
    } else {
      setGenderFilter([...genderFilter, gender]);
    }
  };
  
  const handleToggleNoteType = (type: string) => {
    if (noteTypeFilter.includes(type)) {
      setNoteTypeFilter(noteTypeFilter.filter(t => t !== type));
    } else {
      setNoteTypeFilter([...noteTypeFilter, type]);
    }
  };
  
  const handleToggleJobStatus = (status: string) => {
    if (jobStatusFilter.includes(status)) {
      setJobStatusFilter(jobStatusFilter.filter(s => s !== status));
    } else {
      setJobStatusFilter([...jobStatusFilter, status]);
    }
  };

  return (
    <div className="flex flex-col space-y-2">
      <div className="flex space-x-2">
        <Popover open={isFilterOpen} onOpenChange={setIsFilterOpen}>
          <PopoverTrigger asChild>
            <Button variant="outline" className="flex items-center gap-2">
              <Filter className="h-4 w-4" />
              Advanced Filters
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80 p-0" align="start">
            <Card className="border-0 shadow-none">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Advanced Filters</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 max-h-[70vh] overflow-y-auto">
                <Accordion type="multiple" defaultValue={[filterType]}>
                  {filterType === 'patient' && (
                    <AccordionItem value="patient">
                      <AccordionTrigger>Patient Filters</AccordionTrigger>
                      <AccordionContent className="space-y-4">
                        <div className="space-y-2">
                          <Label>Gender</Label>
                          <div className="flex flex-wrap gap-2">
                            <Badge 
                              variant={genderFilter.includes("male") ? "default" : "outline"}
                              className="cursor-pointer"
                              onClick={() => handleToggleGender("male")}
                            >
                              Male
                            </Badge>
                            <Badge 
                              variant={genderFilter.includes("female") ? "default" : "outline"}
                              className="cursor-pointer"
                              onClick={() => handleToggleGender("female")}
                            >
                              Female
                            </Badge>
                            <Badge 
                              variant={genderFilter.includes("other") ? "default" : "outline"}
                              className="cursor-pointer"
                              onClick={() => handleToggleGender("other")}
                            >
                              Other
                            </Badge>
                          </div>
                        </div>
                        
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <Label>Age Range</Label>
                            <span className="text-sm text-muted-foreground">
                              {ageRange[0]} - {ageRange[1]} years
                            </span>
                          </div>
                          <Slider
                            defaultValue={[0, 100]}
                            min={0}
                            max={100}
                            step={1}
                            value={ageRange}
                            onValueChange={(value) => setAgeRange(value as [number, number])}
                          />
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="mrn">MRN</Label>
                          <Input 
                            id="mrn"
                            placeholder="Enter MRN..."
                            value={mrnFilter}
                            onChange={(e) => setMrnFilter(e.target.value)}
                          />
                        </div>
                        
                        <div className="space-y-2">
                          <Label>Common Conditions</Label>
                          <div className="space-y-2">
                            {["Hypertension", "Diabetes", "Asthma", "COPD", "Anxiety"].map(condition => (
                              <div className="flex items-center space-x-2" key={condition}>
                                <Checkbox 
                                  id={`condition-${condition}`}
                                  checked={conditionFilter.includes(condition)}
                                  onCheckedChange={(checked) => {
                                    if (checked) {
                                      setConditionFilter([...conditionFilter, condition]);
                                    } else {
                                      setConditionFilter(conditionFilter.filter(c => c !== condition));
                                    }
                                  }}
                                />
                                <label
                                  htmlFor={`condition-${condition}`}
                                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                                >
                                  {condition}
                                </label>
                              </div>
                            ))}
                          </div>
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  )}
                  
                  {filterType === 'note' && (
                    <AccordionItem value="note">
                      <AccordionTrigger>Note Filters</AccordionTrigger>
                      <AccordionContent className="space-y-4">
                        <div className="space-y-2">
                          <Label>Note Type</Label>
                          <div className="flex flex-wrap gap-2">
                            {["SOAP Note", "Progress Note", "H&P", "Discharge Summary", "Consultation Note"].map(type => (
                              <Badge 
                                key={type}
                                variant={noteTypeFilter.includes(type) ? "default" : "outline"}
                                className="cursor-pointer"
                                onClick={() => handleToggleNoteType(type)}
                              >
                                {type}
                              </Badge>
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
                                  onSelect={(date) => setNoteDateRange([date, noteDateRange[1]])}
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
                                  onSelect={(date) => setNoteDateRange([noteDateRange[0], date])}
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
                            onChange={(e) => setNoteAuthorFilter(e.target.value)}
                          />
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  )}
                  
                  {filterType === 'job' && (
                    <AccordionItem value="job">
                      <AccordionTrigger>Job Filters</AccordionTrigger>
                      <AccordionContent className="space-y-4">
                        <div className="space-y-2">
                          <Label>Status</Label>
                          <div className="flex flex-wrap gap-2">
                            {["completed", "in_progress", "failed", "queued"].map(status => (
                              <Badge 
                                key={status}
                                variant={jobStatusFilter.includes(status) ? "default" : "outline"}
                                className="cursor-pointer"
                                onClick={() => handleToggleJobStatus(status)}
                              >
                                {status === "in_progress" ? "In Progress" : 
                                 status.charAt(0).toUpperCase() + status.slice(1)}
                              </Badge>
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
                                  onSelect={(date) => setJobDateRange([date, jobDateRange[1]])}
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
                                  onSelect={(date) => setJobDateRange([jobDateRange[0], date])}
                                  initialFocus
                                />
                              </PopoverContent>
                            </Popover>
                          </div>
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  )}
                </Accordion>
                
                <div className="space-y-2 pt-2">
                  <div className="flex space-x-2">
                    <Button className="flex-1" onClick={handleSearch}>
                      Apply Filters
                    </Button>
                    
                    {onSaveFilter && (
                      <Button 
                        variant="outline" 
                        size="icon"
                        onClick={() => setShowSaveDialog(!showSaveDialog)}
                        title="Save filter"
                      >
                        <Save className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                  
                  {showSaveDialog && (
                    <div className="space-y-2 pt-2">
                      <Label htmlFor="filterName">Filter Name</Label>
                      <div className="flex space-x-2">
                        <Input
                          id="filterName"
                          placeholder="Enter name for this filter"
                          value={filterName}
                          onChange={(e) => setFilterName(e.target.value)}
                        />
                        <Button 
                          size="sm" 
                          onClick={handleSaveFilter}
                          disabled={!filterName.trim()}
                        >
                          Save
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
                
                {savedFilters.length > 0 && (
                  <div className="space-y-2 border-t pt-4 mt-2">
                    <h4 className="text-sm font-medium">Saved Filters</h4>
                    <div className="space-y-1">
                      {savedFilters.map((filter) => (
                        <div 
                          key={filter.id} 
                          className="flex items-center justify-between rounded-md px-2 py-1 text-sm hover:bg-muted cursor-pointer"
                          onClick={() => handleLoadFilter(filter)}
                        >
                          <span>{filter.name}</span>
                          <Share className="h-3 w-3 text-muted-foreground" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
}
