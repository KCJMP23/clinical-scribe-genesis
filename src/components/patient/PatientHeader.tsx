
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { NoteGenerator } from "@/components/note-generation/NoteGenerator";
import { EnhancePatientRecord } from "@/components/patient/EnhancePatientRecord";
import { Calendar, FileText, Plus, Database } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface PatientHeaderProps {
  patient: {
    id: string;
    first_name: string;
    last_name: string;
    date_of_birth: string;
    gender: string;
    mrn: string;
  };
  isNoteDialogOpen: boolean;
  setIsNoteDialogOpen: (open: boolean) => void;
  onNoteGenerated: () => void;
}

export function PatientHeader({ 
  patient, 
  isNoteDialogOpen,
  setIsNoteDialogOpen,
  onNoteGenerated
}: PatientHeaderProps) {
  const age = calculateAge(patient.date_of_birth);
  const formattedDob = formatDate(patient.date_of_birth);
  
  const [isEnhanceDialogOpen, setIsEnhanceDialogOpen] = useState(false);

  function calculateAge(dateOfBirth: string): number {
    const dob = new Date(dateOfBirth);
    const today = new Date();
    
    let age = today.getFullYear() - dob.getFullYear();
    const monthDiff = today.getMonth() - dob.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
      age--;
    }
    
    return age;
  }
  
  function formatDate(dateString: string): string {
    try {
      return format(new Date(dateString), 'MMM d, yyyy');
    } catch (e) {
      return dateString;
    }
  }
  
  return (
    <div className="mb-6">
      <div className="frosted-panel flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl md:text-3xl font-semibold">
              {patient.first_name} {patient.last_name}
            </h1>
            <span className={cn(
              "px-2 py-0.5 rounded-md text-xs font-medium",
              patient.gender === 'M' ? 'bg-blue-100 text-blue-800' : 'bg-pink-100 text-pink-800'
            )}>
              {patient.gender === 'M' ? 'Male' : 'Female'}
            </span>
          </div>
          
          <div className="flex flex-wrap gap-x-6 gap-y-1 mt-1 text-sm">
            <div className="flex items-center">
              <span className="text-muted-foreground mr-1.5">MRN:</span> 
              <span className="font-medium">{patient.mrn}</span>
            </div>
            <div className="flex items-center">
              <span className="text-muted-foreground mr-1.5">DOB:</span>
              <span className="font-medium">{formattedDob}</span>
            </div>
            <div className="flex items-center">
              <span className="text-muted-foreground mr-1.5">Age:</span>
              <span className="font-medium">{age} years</span>
            </div>
          </div>
        </div>
        
        <div className="flex flex-wrap gap-2">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setIsEnhanceDialogOpen(true)}
            className="flex items-center gap-1.5"
          >
            <Database className="h-4 w-4" />
            <span className="hidden sm:inline">Enhance Record</span>
          </Button>

          <Button 
            onClick={() => setIsNoteDialogOpen(true)}
            size="sm"
            className="flex items-center gap-1.5"
          >
            <FileText className="h-4 w-4" />
            <span className="hidden sm:inline">Generate Note</span>
          </Button>
        </div>
      </div>
      
      <Dialog open={isNoteDialogOpen} onOpenChange={setIsNoteDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Generate Clinical Note</DialogTitle>
          </DialogHeader>
          <NoteGenerator 
            patientId={patient.id} 
            onNoteGenerated={onNoteGenerated}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={isEnhanceDialogOpen} onOpenChange={setIsEnhanceDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Enhance Patient Record</DialogTitle>
          </DialogHeader>
          <EnhancePatientRecord 
            patientId={patient.id} 
            onEnhanced={onNoteGenerated} // Reuse the same callback to refresh data
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
