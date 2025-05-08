
import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { FilterBadge } from "./FilterBadge";

interface PatientFiltersProps {
  genderFilter: string[];
  ageRange: [number, number];
  mrnFilter: string;
  conditionFilter: string[];
  onGenderChange: (gender: string) => void;
  onAgeRangeChange: (range: [number, number]) => void;
  onMrnChange: (mrn: string) => void;
  onConditionChange: (condition: string, checked: boolean) => void;
}

export function PatientFilters({
  genderFilter,
  ageRange,
  mrnFilter,
  conditionFilter,
  onGenderChange,
  onAgeRangeChange,
  onMrnChange,
  onConditionChange
}: PatientFiltersProps) {
  const commonConditions = ["Hypertension", "Diabetes", "Asthma", "COPD", "Anxiety"];

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>Gender</Label>
        <div className="flex flex-wrap gap-2">
          <FilterBadge 
            active={genderFilter.includes("male")}
            label="Male"
            onClick={() => onGenderChange("male")}
          />
          <FilterBadge 
            active={genderFilter.includes("female")}
            label="Female"
            onClick={() => onGenderChange("female")}
          />
          <FilterBadge 
            active={genderFilter.includes("other")}
            label="Other"
            onClick={() => onGenderChange("other")}
          />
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
          onValueChange={(value) => onAgeRangeChange(value as [number, number])}
        />
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="mrn">MRN</Label>
        <Input 
          id="mrn"
          placeholder="Enter MRN..."
          value={mrnFilter}
          onChange={(e) => onMrnChange(e.target.value)}
        />
      </div>
      
      <div className="space-y-2">
        <Label>Common Conditions</Label>
        <div className="space-y-2">
          {commonConditions.map(condition => (
            <div className="flex items-center space-x-2" key={condition}>
              <Checkbox 
                id={`condition-${condition}`}
                checked={conditionFilter.includes(condition)}
                onCheckedChange={(checked) => {
                  onConditionChange(condition, !!checked);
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
    </div>
  );
}
