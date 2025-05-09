
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useIsMobile } from "@/hooks/use-mobile";

interface Patient {
  id: string;
  name: string;
  mrn: string;
}

interface ExportConfigurationCardProps {
  patients: Patient[];
  selectedPatient: string;
  selectedNoteType: string;
  onPatientSelect: (patientId: string) => void;
  onNoteTypeSelect: (noteType: string) => void;
  isLoading: boolean;
}

export function ExportConfigurationCard({
  patients,
  selectedPatient,
  selectedNoteType,
  onPatientSelect,
  onNoteTypeSelect,
  isLoading
}: ExportConfigurationCardProps) {
  const isMobile = useIsMobile();
  
  return (
    <Card>
      <CardHeader className={isMobile ? 'pb-3' : ''}>
        <CardTitle>Export Configuration</CardTitle>
        <CardDescription>
          Select what data you want to export
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div>Loading options...</div>
        ) : (
          <>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">Select Patient (Optional)</label>
              <Select value={selectedPatient} onValueChange={onPatientSelect}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="All patients" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All patients</SelectItem>
                  {patients.map((patient) => (
                    <SelectItem key={patient.id} value={patient.id}>
                      {patient.name} (MRN: {patient.mrn})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">Select Note Type (Optional)</label>
              <Select value={selectedNoteType} onValueChange={onNoteTypeSelect}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="All note types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All note types</SelectItem>
                  <SelectItem value="SOAP Note">SOAP Note</SelectItem>
                  <SelectItem value="Progress Note">Progress Note</SelectItem>
                  <SelectItem value="H&P">History & Physical</SelectItem>
                  <SelectItem value="Discharge Summary">Discharge Summary</SelectItem>
                  <SelectItem value="Consultation Note">Consultation Note</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
