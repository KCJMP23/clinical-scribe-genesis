import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  FileText, 
  ClipboardList, 
  Pill, 
  AlertCircle, 
  Stethoscope,
  Image, 
  PenSquare, 
  Save,
  Calendar,
  Download,
  Plus,
  Brain,
  Database,
  FileJson
} from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { NoteGenerator } from "@/components/note-generation/NoteGenerator";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { NoteEditingForm } from "@/components/NoteEditingForm";
import { useNoteMemory } from "@/hooks/useNoteMemory";
import { useAuth } from "@/contexts/AuthContext";
import { ClinicalEntityExtraction } from "@/components/note-generation/ClinicalEntityExtraction";
import { ClinicalEntityHighlighter } from "@/components/note-generation/ClinicalEntityHighlighter";
import { TabularNoteViewer } from "@/components/TabularNoteViewer";
import { BigQueryIntegration } from "@/components/BigQueryIntegration";
import { FhirResourceViewer } from "@/components/FhirResourceViewer";

interface Patient {
  id: string;
  first_name: string;
  last_name: string;
  date_of_birth: string;
  gender: string;
  mrn: string;
}

interface Note {
  id: string;
  patient_id: string;
  type: string;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
}

interface Medication {
  id: string;
  patient_id: string;
  name: string;
  dosage: string;
  frequency: string;
  start_date: string;
  end_date: string | null;
  active: boolean;
}

interface Condition {
  id: string;
  patient_id: string;
  name: string;
  status: string;
  onset_date: string | null;
}

interface Lab {
  id: string;
  patient_id: string;
  test_name: string;
  result: string;
  reference_range: string | null;
  test_date: string;
}

interface Imaging {
  id: string;
  patient_id: string;
  type: string;
  description: string;
  image_url: string | null;
  performed_date: string;
}

const PatientDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [medications, setMedications] = useState<Medication[]>([]);
  const [conditions, setConditions] = useState<Condition[]>([]);
  const [labs, setLabs] = useState<Lab[]>([]);
  const [imaging, setImaging] = useState<Imaging[]>([]);
  const [loading, setLoading] = useState(true);
  const [editNoteId, setEditNoteId] = useState<string | null>(null);
  const [editedNoteContent, setEditedNoteContent] = useState("");
  const [savingNote, setSavingNote] = useState(false);
  const [isNoteDialogOpen, setIsNoteDialogOpen] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();
  const { applyLearningToNote } = useNoteMemory();
  const [isApplyingAI, setIsApplyingAI] = useState(false);
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [extractedEntities, setExtractedEntities] = useState<any[]>([]);
  const [viewMode, setViewMode] = useState<'traditional' | 'tabular' | 'fhir' | 'bigquery'>('traditional');

  useEffect(() => {
    if (id) {
      fetchPatientData(id);
    }
  }, [id]);

  const fetchPatientData = async (patientId: string) => {
    try {
      setLoading(true);
      
      // Fetch patient details
      const { data: patientData, error: patientError } = await supabase
        .from("patients")
        .select("*")
        .eq("id", patientId)
        .single();
        
      if (patientError) throw patientError;
      setPatient(patientData);
      
      // Fetch patient notes
      const { data: notesData, error: notesError } = await supabase
        .from("medical_notes")
        .select("*")
        .eq("patient_id", patientId)
        .order("created_at", { ascending: false });
        
      if (notesError) throw notesError;
      setNotes(notesData || []);
      
      // Fetch medications
      const { data: medsData, error: medsError } = await supabase
        .from("medications")
        .select("*")
        .eq("patient_id", patientId)
        .order("start_date", { ascending: false });
        
      if (medsError) throw medsError;
      setMedications(medsData || []);
      
      // Fetch conditions
      const { data: conditionsData, error: conditionsError } = await supabase
        .from("conditions")
        .select("*")
        .eq("patient_id", patientId);
        
      if (conditionsError) throw conditionsError;
      setConditions(conditionsData || []);
      
      // Fetch labs
      const { data: labsData, error: labsError } = await supabase
        .from("labs")
        .select("*")
        .eq("patient_id", patientId)
        .order("test_date", { ascending: false });
        
      if (labsError) throw labsError;
      setLabs(labsData || []);
      
      // Fetch imaging
      const { data: imagingData, error: imagingError } = await supabase
        .from("imaging")
        .select("*")
        .eq("patient_id", patientId)
        .order("performed_date", { ascending: false });
        
      if (imagingError) throw imagingError;
      setImaging(imagingData || []);
      
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error fetching patient data",
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEditNote = (note: Note) => {
    setEditNoteId(note.id);
    setEditedNoteContent(note.content);
  };

  const handleSaveNote = async () => {
    if (!editNoteId) return;
    
    try {
      setSavingNote(true);
      
      const { error } = await supabase
        .from("medical_notes")
        .update({
          content: editedNoteContent,
          updated_at: new Date().toISOString(),
        })
        .eq("id", editNoteId);
        
      if (error) throw error;
      
      // Update local state
      setNotes(notes.map(note => 
        note.id === editNoteId 
          ? { ...note, content: editedNoteContent, updated_at: new Date().toISOString() }
          : note
      ));
      
      setEditNoteId(null);
      setEditedNoteContent("");
      
      toast({
        title: "Note updated",
        description: "The medical note has been successfully updated.",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error updating note",
        description: error.message,
      });
    } finally {
      setSavingNote(false);
    }
  };

  const handleNoteGenerated = () => {
    if (id) {
      fetchPatientData(id); // Refresh notes after a new one is generated
      setIsNoteDialogOpen(false); // Close dialog
    }
  };

  const getNoteTypeStyle = (type: string) => {
    switch (type.toUpperCase()) {
      case 'SOAP':
      case 'SOAP NOTE':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'H&P':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'DISCHARGE':
      case 'DISCHARGE SUMMARY':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300';
      case 'RADIOLOGY':
      case 'RADIOLOGY REPORT':
        return 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300';
      case 'OPERATIVE':
      case 'OPERATIVE REPORT':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      case 'CONSULTATION':
      case 'CONSULTATION NOTE':
        return 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-300';
      case 'PROGRESS':
      case 'PROGRESS NOTE':
        return 'bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-300';
      case 'ECHOCARDIOGRAM':
      case 'ECHOCARDIOGRAM REPORT':
        return 'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
    }
  };

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'MMM d, yyyy');
    } catch (e) {
      return dateString;
    }
  };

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

  const handleApplyAIToAllNotes = async () => {
    if (!user || notes.length === 0) return;
    
    try {
      setIsApplyingAI(true);
      
      let updatedCount = 0;
      let totalPatterns = 0;
      
      // Process each note
      for (const note of notes) {
        const { enhancedContent, appliedPatterns } = await applyLearningToNote(note.content, user.id);
        
        // Only update if patterns were applied
        if (appliedPatterns > 0) {
          // Update in database
          const { error } = await supabase
            .from("medical_notes")
            .update({
              content: enhancedContent,
              updated_at: new Date().toISOString(),
            })
            .eq("id", note.id);
            
          if (!error) {
            updatedCount++;
            totalPatterns += appliedPatterns;
          }
        }
      }
      
      // Update local state with fresh data
      if (updatedCount > 0) {
        fetchPatientData(id!);
        
        toast({
          title: "AI Enhancement Complete",
          description: `Applied ${totalPatterns} learned patterns to ${updatedCount} notes.`,
        });
      } else {
        toast({
          title: "No Enhancements Applied",
          description: "The system couldn't find any patterns to apply to your notes.",
        });
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Enhancement Failed",
        description: error.message || "An error occurred during AI enhancement",
      });
    } finally {
      setIsApplyingAI(false);
    }
  };

  // Clear extracted entities when changing notes
  useEffect(() => {
    setExtractedEntities([]);
  }, [selectedNoteId]);

  if (loading) {
    return (
      <Layout>
        <div className="container py-8 flex justify-center items-center">
          <div className="text-center">
            <div className="text-lg font-medium">Loading patient data...</div>
          </div>
        </div>
      </Layout>
    );
  }

  if (!patient) {
    return (
      <Layout>
        <div className="container py-8 flex justify-center items-center">
          <div className="text-center">
            <h2 className="text-xl font-bold">Patient Not Found</h2>
            <p className="text-muted-foreground mt-2">The patient record you're looking for doesn't exist or you don't have permission to view it.</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container py-4 px-0 md:py-6 max-w-screen-xl mx-auto">
        {/* Patient header */}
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
                  {id && (
                    <NoteGenerator 
                      patientId={id} 
                      onNoteGenerated={handleNoteGenerated}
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
        
        {/* View mode selection */}
        <div className="mb-6">
          <div className="flex flex-wrap gap-2 p-2 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm">
            <Button 
              variant={viewMode === 'traditional' ? 'default' : 'outline'}
              onClick={() => setViewMode('traditional')}
              className="flex-1"
            >
              <FileText className="mr-2 h-4 w-4" />
              Traditional View
            </Button>
            <Button 
              variant={viewMode === 'tabular' ? 'default' : 'outline'}
              onClick={() => setViewMode('tabular')}
              className="flex-1"
            >
              <ClipboardList className="mr-2 h-4 w-4" />
              Tabular View
            </Button>
            <Button 
              variant={viewMode === 'fhir' ? 'default' : 'outline'}
              onClick={() => setViewMode('fhir')}
              className="flex-1"
            >
              <FileJson className="mr-2 h-4 w-4" />
              FHIR View
            </Button>
            <Button 
              variant={viewMode === 'bigquery' ? 'default' : 'outline'}
              onClick={() => setViewMode('bigquery')}
              className="flex-1"
            >
              <Database className="mr-2 h-4 w-4" />
              BigQuery
            </Button>
          </div>
        </div>
        
        {viewMode === 'traditional' && (
          <Tabs defaultValue="notes" className="w-full">
            <TabsList className="mb-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm">
              <TabsTrigger value="notes" className="gap-2">
                <FileText className="h-4 w-4" />
                <span className="hidden sm:inline">Notes</span>
              </TabsTrigger>
              <TabsTrigger value="medications" className="gap-2">
                <Pill className="h-4 w-4" />
                <span className="hidden sm:inline">Medications</span>
              </TabsTrigger>
              <TabsTrigger value="conditions" className="gap-2">
                <Stethoscope className="h-4 w-4" />
                <span className="hidden sm:inline">Conditions</span>
              </TabsTrigger>
              <TabsTrigger value="labs" className="gap-2">
                <AlertCircle className="h-4 w-4" />
                <span className="hidden sm:inline">Labs</span>
              </TabsTrigger>
              <TabsTrigger value="imaging" className="gap-2">
                <Image className="h-4 w-4" />
                <span className="hidden sm:inline">Imaging</span>
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="notes" className="mt-0">
              <div className="flex justify-between mb-4 flex-wrap gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={handleApplyAIToAllNotes}
                  disabled={isApplyingAI || !user || notes.length === 0}
                  className="flex items-center gap-1.5"
                >
                  {isApplyingAI ? (
                    <>
                      <div className="animate-spin h-4 w-4" />
                      Applying AI...
                    </>
                  ) : (
                    <>
                      <Brain className="h-4 w-4" />
                      Auto-Enhance All Notes
                    </>
                  )}
                </Button>

                <Button 
                  variant="default" 
                  size="sm" 
                  onClick={() => setIsNoteDialogOpen(true)}
                  className="flex items-center gap-1.5"
                >
                  <Plus className="h-4 w-4" />
                  Generate New Note
                </Button>
              </div>
              
              {notes.length > 0 ? (
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="md:col-span-2 space-y-4">
                    {notes.map((note) => (
                      <Card key={note.id} className="overflow-hidden">
                        <CardHeader className="py-3 flex flex-row items-center justify-between px-4">
                          <div>
                            <CardTitle className="text-lg">{note.title}</CardTitle>
                            <div className="flex flex-wrap items-center gap-2 mt-1">
                              <Badge variant="outline" className={cn("font-normal", getNoteTypeStyle(note.type))}>
                                {note.type}
                              </Badge>
                              <span className="text-xs text-muted-foreground">
                                {formatDate(note.created_at)}
                              </span>
                            </div>
                          </div>
                          
                          <div className="flex gap-2">
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="h-8 w-8 p-0"
                              onClick={() => setSelectedNoteId(selectedNoteId === note.id ? null : note.id)}
                            >
                              <Brain className="h-4 w-4" />
                              <span className="sr-only">Analyze note</span>
                            </Button>
                            
                            {editNoteId !== note.id && (
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="h-8 w-8 p-0"
                                onClick={() => handleEditNote(note)}
                              >
                                <PenSquare className="h-4 w-4" />
                                <span className="sr-only">Edit note</span>
                              </Button>
                            )}
                          </div>
                        </CardHeader>
                        <CardContent className="px-4 py-3">
                          {editNoteId === note.id ? (
                            <NoteEditingForm
                              noteId={note.id}
                              originalContent={note.content}
                              onSave={async (content) => {
                                setEditedNoteContent(content);
                                await handleSaveNote();
                              }}
                              onCancel={() => setEditNoteId(null)}
                            />
                          ) : (
                            selectedNoteId === note.id && extractedEntities.length > 0 ? (
                              <ClinicalEntityHighlighter 
                                content={note.content}
                                entities={extractedEntities}
                              />
                            ) : (
                              <div className="whitespace-pre-line">{note.content}</div>
                            )
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                  
                  <div>
                    {selectedNoteId && (
                      <ClinicalEntityExtraction 
                        noteId={selectedNoteId} 
                        noteContent={notes.find(n => n.id === selectedNoteId)?.content}
                        onEntitiesExtracted={(entities) => setExtractedEntities(entities)}
                      />
                    )}
                  </div>
                </div>
              ) : (
                <Card>
                  <CardContent className="py-8 flex justify-center items-center flex-col">
                    <FileText className="h-12 w-12 text-muted-foreground mb-3" />
                    <p className="text-muted-foreground text-center">
                      No notes found for this patient.
                    </p>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="mt-4"
                      onClick={() => setIsNoteDialogOpen(true)}
                    >
                      <Plus className="mr-1.5 h-4 w-4" />
                      Generate a Note
                    </Button>
                  </CardContent>
                </Card>
              )}
              
              <Dialog open={isNoteDialogOpen} onOpenChange={setIsNoteDialogOpen}>
                <DialogContent className="sm:max-w-[500px]">
                  <DialogHeader>
                    <DialogTitle>Generate Clinical Note</DialogTitle>
                  </DialogHeader>
                  {id && (
                    <NoteGenerator 
                      patientId={id} 
                      onNoteGenerated={handleNoteGenerated}
                    />
                  )}
                </DialogContent>
              </Dialog>
            </TabsContent>
            
            <TabsContent value="medications" className="mt-0">
              <Card>
                <CardHeader>
                  <CardTitle>Medications</CardTitle>
                </CardHeader>
                <CardContent>
                  {medications.length > 0 ? (
                    <div className="grid gap-4">
                      {medications.map((med) => (
                        <div key={med.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 border rounded-md">
                          <div>
                            <div className="font-medium">{med.name}</div>
                            <div className="text-sm text-muted-foreground">{med.dosage} • {med.frequency}</div>
                            <div className="text-xs text-muted-foreground mt-1">
                              Since {formatDate(med.start_date)}
                              {med.end_date && ` until ${formatDate(med.end_date)}`}
                            </div>
                          </div>
                          <Badge 
                            variant={med.active ? "default" : "secondary"} 
                            className="mt-2 sm:mt-0"
                          >
                            {med.active ? "Active" : "Inactive"}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="py-8 flex justify-center items-center flex-col">
                      <Pill className="h-12 w-12 text-muted-foreground mb-3" />
                      <p className="text-muted-foreground text-center">
                        No medications found for this patient.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="conditions" className="mt-0">
              <Card>
                <CardHeader>
                  <CardTitle>Conditions</CardTitle>
                </CardHeader>
                <CardContent>
                  {conditions.length > 0 ? (
                    <div className="grid gap-4">
                      {conditions.map((condition) => (
                        <div key={condition.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 border rounded-md">
                          <div>
                            <div className="font-medium">{condition.name}</div>
                            {condition.onset_date && (
                              <div className="text-xs text-muted-foreground mt-1">
                                Onset: {formatDate(condition.onset_date)}
                              </div>
                            )}
                          </div>
                          <Badge 
                            variant={condition.status.toLowerCase() === "active" ? "default" : "secondary"}
                            className="mt-2 sm:mt-0"
                          >
                            {condition.status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="py-8 flex justify-center items-center flex-col">
                      <Stethoscope className="h-12 w-12 text-muted-foreground mb-3" />
                      <p className="text-muted-foreground text-center">
                        No conditions found for this patient.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="labs" className="mt-0">
              <Card>
                <CardHeader>
                  <CardTitle>Laboratory Results</CardTitle>
                </CardHeader>
                <CardContent>
                  {labs.length > 0 ? (
                    <div className="grid gap-4">
                      {labs.map((lab) => (
                        <div key={lab.id} className="p-3 border rounded-md">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between">
                            <div className="font-medium">{lab.test_name}</div>
                            <div className="text-xs text-muted-foreground">
                              {formatDate(lab.test_date)}
                            </div>
                          </div>
                          <div className="mt-2">
                            <div className="text-sm"><strong>Result:</strong> {lab.result}</div>
                            {lab.reference_range && (
                              <div className="text-xs text-muted-foreground">
                                <strong>Reference Range:</strong> {lab.reference_range}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="py-8 flex justify-center items-center flex-col">
                      <AlertCircle className="h-12 w-12 text-muted-foreground mb-3" />
                      <p className="text-muted-foreground text-center">
                        No lab results found for this patient.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="imaging" className="mt-0">
              <Card>
                <CardHeader>
                  <CardTitle>Imaging Studies</CardTitle>
                </CardHeader>
                <CardContent>
                  {imaging.length > 0 ? (
                    <div className="grid gap-4">
                      {imaging.map((img) => (
                        <div key={img.id} className="p-3 border rounded-md">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between">
                            <div>
                              <div className="font-medium">{img.type}</div>
                              <div className="text-xs text-muted-foreground">
                                {formatDate(img.performed_date)}
                              </div>
                            </div>
                            {img.image_url && (
                              <Button variant="outline" size="sm" className="mt-2 sm:mt-0">
                                View Image
                              </Button>
                            )}
                          </div>
                          <div className="mt-2 text-sm">{img.description}</div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="py-8 flex justify-center items-center flex-col">
                      <Image className="h-12 w-12 text-muted-foreground mb-3" />
                      <p className="text-muted-foreground text-center">
                        No imaging studies found for this patient.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        )}
        
        {viewMode === 'tabular' && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Tabular Note Viewer</CardTitle>
              </CardHeader>
              <CardContent>
                {id && <TabularNoteViewer patientId={id} />}
              </CardContent>
            </Card>
          </div>
        )}
        
        {viewMode === 'fhir' && (
          <div className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <FhirResourceViewer 
                resourceId={id} 
                resourceType="Patient" 
              />
              
              <FhirResourceViewer 
                resourceId={id} 
                resourceType="Condition" 
              />
              
              <FhirResourceViewer 
                resourceId={id} 
                resourceType="MedicationStatement" 
              />
              
              <FhirResourceViewer 
                resourceId={id} 
                resourceType="DiagnosticReport" 
              />
            </div>
          </div>
        )}
        
        {viewMode === 'bigquery' && (
          <div className="space-y-6">
            <BigQueryIntegration />
          </div>
        )}
      </div>
    </Layout>
  );
};

export default PatientDetail;
