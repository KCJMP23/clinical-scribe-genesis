
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DataPagination } from "@/components/ui/data-pagination";
import { useIsMobile } from "@/hooks/use-mobile";

interface Patient {
  id: string;
  name: string;
  mrn: string;
}

interface PatientSelectionCardProps {
  patients: Patient[];
  selectedPatient: string;
  onPatientSelect: (patientId: string) => void;
  isLoading: boolean;
}

export function PatientSelectionCard({
  patients,
  selectedPatient,
  onPatientSelect,
  isLoading
}: PatientSelectionCardProps) {
  const isMobile = useIsMobile();
  
  // Render patient item for pagination
  const renderPatientItem = (patient: Patient) => (
    <div 
      key={patient.id} 
      className={`p-3 border rounded-md cursor-pointer transition-colors ${
        patient.id === selectedPatient ? 'bg-primary/10 border-primary/30' : 'hover:bg-muted/50'
      }`}
      onClick={() => onPatientSelect(patient.id)}
    >
      <div className="font-medium">{patient.name}</div>
      <div className="text-xs text-muted-foreground">MRN: {patient.mrn}</div>
    </div>
  );

  const selectedPatientInfo = patients.find(p => p.id === selectedPatient);

  return (
    <Card>
      <CardHeader className={isMobile ? 'pb-3' : ''}>
        <CardTitle>Patient Selection</CardTitle>
        <CardDescription>
          Choose a patient to generate notes for
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div>Loading patients...</div>
        ) : patients.length > 0 ? (
          <>
            {isMobile ? (
              // Mobile view with pagination
              <div className="space-y-4">
                <DataPagination
                  data={patients}
                  itemsPerPage={5}
                  renderItem={(patient) => renderPatientItem(patient)}
                  emptyState={
                    <div className="text-center py-4">
                      <p>No patients available.</p>
                    </div>
                  }
                />
                
                {selectedPatientInfo && (
                  <div className="mt-4 p-3 bg-muted/30 rounded-md">
                    <p className="font-medium">Selected Patient</p>
                    <p className="text-sm">{selectedPatientInfo.name}</p>
                    <p className="text-sm text-muted-foreground">MRN: {selectedPatientInfo.mrn}</p>
                  </div>
                )}
              </div>
            ) : (
              // Desktop view with dropdown
              <>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1">Select Patient</label>
                  <Select value={selectedPatient} onValueChange={onPatientSelect}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select patient" />
                    </SelectTrigger>
                    <SelectContent>
                      {patients.map((patient) => (
                        <SelectItem key={patient.id} value={patient.id}>
                          {patient.name} (MRN: {patient.mrn})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {selectedPatient && selectedPatientInfo && (
                  <div className="text-sm">
                    <p><strong>Selected:</strong> {selectedPatientInfo.name}</p>
                    <p><strong>MRN:</strong> {selectedPatientInfo.mrn}</p>
                  </div>
                )}
              </>
            )}
          </>
        ) : (
          <div className="text-center py-4">
            <p>No patients available. Generate patients first from the Data Generation page.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
