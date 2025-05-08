
import { ReactNode } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

interface SearchAccordionProps {
  defaultValue: string[];
  filterType: 'patient' | 'note' | 'job';
  patientContent?: ReactNode;
  noteContent?: ReactNode;
  jobContent?: ReactNode;
}

export function SearchAccordion({ 
  defaultValue, 
  filterType,
  patientContent,
  noteContent,
  jobContent
}: SearchAccordionProps) {
  return (
    <Accordion type="multiple" defaultValue={defaultValue}>
      {filterType === 'patient' && (
        <AccordionItem value="patient">
          <AccordionTrigger>Patient Filters</AccordionTrigger>
          <AccordionContent className="space-y-4">
            {patientContent}
          </AccordionContent>
        </AccordionItem>
      )}
      
      {filterType === 'note' && (
        <AccordionItem value="note">
          <AccordionTrigger>Note Filters</AccordionTrigger>
          <AccordionContent className="space-y-4">
            {noteContent}
          </AccordionContent>
        </AccordionItem>
      )}
      
      {filterType === 'job' && (
        <AccordionItem value="job">
          <AccordionTrigger>Job Filters</AccordionTrigger>
          <AccordionContent className="space-y-4">
            {jobContent}
          </AccordionContent>
        </AccordionItem>
      )}
    </Accordion>
  );
}
