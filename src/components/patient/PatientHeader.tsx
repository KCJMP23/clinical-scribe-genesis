
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { NoteGenerator } from "@/components/note-generation/NoteGenerator";
import { FileText, Download } from "lucide-react";
import { format } from "date-fns";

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

export function PatientHeader({ patient, isNoteDialogOpen, setIsNoteDialogOpen, onNoteGenerated }: PatientHeaderProps) {
  const calculateAge = (dateOfBirth: string) => {
    try {
      const dob = new Date(dateOfBirth);
      const today = new Date();
      let age = today.getFullYear() - dob.getFullYear();
      const monthDiff = today.getMonth() - dob.getMonth();
      
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
        age--;
      }
      
      return age;
    } catch (e) {
      return "N/A";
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
    <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm p-4 md:p-6 mb-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold">
              {patient.first_name} {patient.last_name}
            </h1>
            <Badge variant="outline" className="ml-2">
              {patient.mrn}
            </Badge>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-1 mt-2 text-muted-foreground">
            <div className="flex items-center gap-1">
              <span className="text-sm font-medium">
                {calculateAge(patient.date_of_birth)} years ({formatDate(patient.date_of_birth)})
              </span>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-sm font-medium">{patient.gender}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Dialog open={isNoteDialogOpen} onOpenChange={setIsNoteDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <FileText className="mr-1.5 h-4 w-4" />
                Add Note
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Generate Clinical Note</DialogTitle>
              </DialogHeader>
              {patient.id && (
                <NoteGenerator 
                  patientId={patient.id} 
                  onNoteGenerated={onNoteGenerated}
                />
              )}
            </DialogContent>
          </Dialog>
          
          <Button variant="outline">
            <Download className="mr-1.5 h-4 w-4" />
            Export
          </Button>
        </div>
      </div>
    </div>
  );
}
