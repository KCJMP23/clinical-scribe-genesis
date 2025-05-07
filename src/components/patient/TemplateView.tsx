
import { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getTemplates, getTemplateById, renderTemplate, TemplateContext, NoteTemplate } from "@/services/NoteTemplateService";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Save, FileText } from "lucide-react";

interface TemplateViewProps {
  patientId: string;
}

export function TemplateView({ patientId }: TemplateViewProps) {
  const [selectedTemplate, setSelectedTemplate] = useState<NoteTemplate | null>(null);
  const [generatedNote, setGeneratedNote] = useState<string>("");
  const [patientData, setPatientData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const templates = getTemplates();
  const { toast } = useToast();
  
  useEffect(() => {
    fetchPatientData();
  }, [patientId]);
  
  const fetchPatientData = async () => {
    setIsLoading(true);
    
    try {
      // Fetch patient basic info
      const { data: patient, error: patientError } = await supabase
        .from('patients')
        .select('*')
        .eq('id', patientId)
        .single();
      
      if (patientError) throw patientError;
      
      // Fetch conditions
      const { data: conditions, error: conditionsError } = await supabase
        .from('conditions')
        .select('*')
        .eq('patient_id', patientId);
        
      if (conditionsError) throw conditionsError;
      
      // Fetch medications
      const { data: medications, error: medsError } = await supabase
        .from('medications')
        .select('*')
        .eq('patient_id', patientId);
        
      if (medsError) throw medsError;
        
      // Fetch labs
      const { data: labs, error: labsError } = await supabase
        .from('labs')
        .select('*')
        .eq('patient_id', patientId);
        
      if (labsError) throw labsError;
      
      setPatientData({
        patient,
        conditions: conditions || [],
        medications: medications || [],
        labs: labs || []
      });
    } catch (error) {
      console.error("Error fetching patient data:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load patient data"
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleTemplateChange = (templateId: string) => {
    const template = getTemplateById(templateId);
    setSelectedTemplate(template || null);
    
    if (template && patientData) {
      generateNoteFromTemplate(template);
    }
  };
  
  const generateNoteFromTemplate = (template: NoteTemplate) => {
    if (!patientData) return;
    
    try {
      const { patient, conditions, medications, labs } = patientData;
      
      // Calculate age
      const birthDate = new Date(patient.date_of_birth);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      if (today.getMonth() < birthDate.getMonth() || 
          (today.getMonth() === birthDate.getMonth() && today.getDate() < birthDate.getDate())) {
        age--;
      }
      
      // Create context for template
      const context: Partial<TemplateContext> = {
        patient: {
          id: patient.id,
          name: `${patient.first_name} ${patient.last_name}`,
          birthDate: patient.date_of_birth,
          gender: patient.gender === 'M' ? 'Male' : patient.gender === 'F' ? 'Female' : patient.gender
        },
        vitals: {
          bloodPressure: "120/80", // Default values
          heartRate: "72",
          respiratoryRate: "16",
          weight: "170 lbs",
          height: "5'10\"",
          temperature: "98.6°F",
          oxygenSaturation: "98%"
        },
        pastMedicalHistory: conditions.map((c: any) => c.name).join(", "),
        medications: medications.map((m: any) => `${m.name} ${m.dosage} ${m.frequency}`),
        labResults: labs.map((l: any) => `${l.test_name}: ${l.result}${l.reference_range ? ' (Reference: ' + l.reference_range + ')' : ''}`)
      };
      
      // Render the template
      const rendered = renderTemplate(template.template, context);
      setGeneratedNote(rendered);
      
    } catch (error) {
      console.error("Error generating note from template:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to generate note from template"
      });
    }
  };
  
  const saveNote = async () => {
    if (!selectedTemplate || !generatedNote.trim()) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "No note content to save"
      });
      return;
    }
    
    setIsSaving(true);
    
    try {
      const today = new Date();
      const formattedDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
      
      const { error } = await supabase
        .from('medical_notes')
        .insert({
          patient_id: patientId,
          type: selectedTemplate.name,
          title: `${selectedTemplate.name} - ${formattedDate}`,
          content: generatedNote
        });
        
      if (error) throw error;
      
      toast({
        title: "Note saved",
        description: `${selectedTemplate.name} note has been saved successfully.`
      });
      
    } catch (error) {
      console.error("Error saving note:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to save note"
      });
    } finally {
      setIsSaving(false);
    }
  };
  
  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-8 flex justify-center items-center">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }
  
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Template-Based Note Generation</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <Label htmlFor="template-select">Select Template</Label>
              <Select onValueChange={handleTemplateChange}>
                <SelectTrigger id="template-select">
                  <SelectValue placeholder="Choose a template" />
                </SelectTrigger>
                <SelectContent>
                  {templates.map(template => (
                    <SelectItem key={template.id} value={template.id}>
                      {template.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            {selectedTemplate && (
              <div className="p-3 bg-muted/30 rounded-md">
                <p className="text-sm font-medium">{selectedTemplate.name}</p>
                <p className="text-xs text-muted-foreground">{selectedTemplate.description}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
      
      {generatedNote && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Generated Note</CardTitle>
            <Button 
              onClick={saveNote}
              disabled={isSaving}
              size="sm"
            >
              {isSaving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save Note
                </>
              )}
            </Button>
          </CardHeader>
          <CardContent>
            <div className="border rounded-md p-4 min-h-[400px] whitespace-pre-line">
              {generatedNote}
            </div>
          </CardContent>
        </Card>
      )}
      
      {!generatedNote && selectedTemplate && (
        <Card>
          <CardContent className="py-8 flex justify-center items-center flex-col">
            <FileText className="h-12 w-12 text-muted-foreground mb-3" />
            <p className="text-muted-foreground text-center">
              Select a template to generate a note based on the patient's data.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
