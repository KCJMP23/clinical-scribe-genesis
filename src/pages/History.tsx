
import { useState, useEffect } from "react";
import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Eye, Download, RefreshCw, FileText } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { NoteGenerator } from "@/components/note-generation/NoteGenerator";

interface MedicalNote {
  id: string;
  title: string;
  type: string;
  content: string;
  patient_id: string;
  created_at: string;
  updated_at: string;
  patient?: {
    first_name: string;
    last_name: string;
    mrn: string;
  };
}

export default function History() {
  const [notes, setNotes] = useState<MedicalNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedNote, setSelectedNote] = useState<MedicalNote | null>(null);
  const [viewNoteOpen, setViewNoteOpen] = useState(false);
  const [generateDialogOpen, setGenerateDialogOpen] = useState(false);
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    try {
      setLoading(true);
      
      // Fetch notes with patient information
      const { data, error } = await supabase
        .from('medical_notes')
        .select(`
          *,
          patient:patient_id (
            first_name,
            last_name,
            mrn
          )
        `)
        .order('created_at', { ascending: false });
        
      if (error) {
        throw error;
      }
      
      setNotes(data || []);
    } catch (error: any) {
      console.error('Error fetching notes:', error);
      toast({
        title: "Error loading notes",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), "MMM d, yyyy, h:mm a");
    } catch (e) {
      return dateString;
    }
  };

  const handleViewNote = (note: MedicalNote) => {
    setSelectedNote(note);
    setViewNoteOpen(true);
  };

  const handleViewPatient = (patientId: string) => {
    navigate(`/patients/${patientId}`);
  };

  const handleGenerateForPatient = (patientId: string) => {
    setSelectedPatientId(patientId);
    setGenerateDialogOpen(true);
  };

  const handleRefreshNote = async (noteId: string, patientId: string, noteType: string) => {
    setSelectedPatientId(patientId);
    
    try {
      // Delete the old note
      const { error: deleteError } = await supabase
        .from('medical_notes')
        .delete()
        .eq('id', noteId);
        
      if (deleteError) throw deleteError;
      
      // Open dialog to regenerate a note of the same type
      setGenerateDialogOpen(true);
      
      toast({
        title: "Regenerating note",
        description: `Preparing to regenerate ${noteType}`,
      });
    } catch (error: any) {
      toast({
        title: "Error refreshing note",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const handleDownloadNote = (note: MedicalNote) => {
    // Create text content
    const patientName = note.patient ? `${note.patient.first_name} ${note.patient.last_name}` : "Unknown Patient";
    const mrn = note.patient?.mrn || "Unknown MRN";
    
    const textContent = `Title: ${note.title}
Type: ${note.type}
Patient: ${patientName} (MRN: ${mrn})
Date: ${formatDate(note.created_at)}

${note.content}`;
    
    // Create blob and download
    const blob = new Blob([textContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${note.type.replace(/\s+/g, '-')}_${formatDate(note.created_at).replace(/,\s+/g, '_').replace(/\s+/g, '-')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast({
      title: "Note downloaded",
      description: `${note.title} has been downloaded as a text file.`
    });
  };

  const handleNoteGenerated = () => {
    fetchNotes();
    setGenerateDialogOpen(false);
  };

  const getNoteBadgeStyle = (type: string) => {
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

  return (
    <Layout>
      <div className="page-container">
        <div className="page-header">
          <h1 className="page-title">Note History</h1>
          <p className="page-description">
            View, manage and regenerate clinical notes
          </p>
        </div>
        
        <Tabs defaultValue="all" className="w-full mb-6">
          <div className="flex justify-between items-center">
            <TabsList>
              <TabsTrigger value="all">All Notes</TabsTrigger>
              <TabsTrigger value="soap">SOAP Notes</TabsTrigger>
              <TabsTrigger value="hp">H&P</TabsTrigger>
              <TabsTrigger value="progress">Progress Notes</TabsTrigger>
            </TabsList>
            
            <Dialog open={generateDialogOpen} onOpenChange={setGenerateDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <FileText className="mr-2 h-4 w-4" /> Generate New Note
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle>Generate Clinical Note</DialogTitle>
                </DialogHeader>
                {selectedPatientId && (
                  <NoteGenerator 
                    patientId={selectedPatientId} 
                    onNoteGenerated={handleNoteGenerated}
                  />
                )}
              </DialogContent>
            </Dialog>
          </div>
        </Tabs>
        
        <Card className="frosted-panel">
          <CardHeader>
            <CardTitle>Generated Clinical Notes</CardTitle>
            <CardDescription>
              View and manage your clinical notes across all patients
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="py-12 flex justify-center items-center">
                <div className="text-center text-muted-foreground">Loading notes...</div>
              </div>
            ) : notes.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Patient</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {notes.map((note) => (
                    <TableRow key={note.id}>
                      <TableCell className="font-medium">{note.title}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={getNoteBadgeStyle(note.type)}>
                          {note.type}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button 
                          variant="link" 
                          className="p-0 h-auto"
                          onClick={() => handleViewPatient(note.patient_id)}
                        >
                          {note.patient ? 
                            `${note.patient.first_name} ${note.patient.last_name}` : 
                            "Unknown Patient"}
                        </Button>
                      </TableCell>
                      <TableCell>{formatDate(note.created_at)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end space-x-2">
                          <Button variant="ghost" size="icon" onClick={() => handleViewNote(note)}>
                            <Eye className="h-4 w-4" />
                            <span className="sr-only">View</span>
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => handleDownloadNote(note)}
                          >
                            <Download className="h-4 w-4" />
                            <span className="sr-only">Download</span>
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => handleRefreshNote(note.id, note.patient_id, note.type)}
                          >
                            <RefreshCw className="h-4 w-4" />
                            <span className="sr-only">Regenerate</span>
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="py-12 flex flex-col justify-center items-center">
                <FileText className="h-12 w-12 text-muted-foreground mb-3" />
                <p className="text-muted-foreground text-center mb-4">
                  No clinical notes have been generated yet.
                </p>
                <Button onClick={() => setGenerateDialogOpen(true)}>
                  Generate Your First Note
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Note Viewer Dialog */}
        {selectedNote && (
          <Dialog open={viewNoteOpen} onOpenChange={setViewNoteOpen}>
            <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{selectedNote.title}</DialogTitle>
              </DialogHeader>
              <div className="flex flex-wrap gap-2 mb-4">
                <Badge variant="outline" className={getNoteBadgeStyle(selectedNote.type)}>
                  {selectedNote.type}
                </Badge>
                <div className="text-sm text-muted-foreground">
                  Generated: {formatDate(selectedNote.created_at)}
                </div>
              </div>
              {selectedNote.patient && (
                <div className="mb-4 p-2 bg-muted rounded-md">
                  <div className="font-medium">Patient: {selectedNote.patient.first_name} {selectedNote.patient.last_name}</div>
                  <div className="text-sm text-muted-foreground">MRN: {selectedNote.patient.mrn}</div>
                </div>
              )}
              <div className="whitespace-pre-line border p-4 rounded-md">
                {selectedNote.content}
              </div>
              <div className="flex justify-end gap-2 mt-4">
                <Button 
                  variant="outline" 
                  onClick={() => handleDownloadNote(selectedNote)}
                >
                  <Download className="mr-2 h-4 w-4" /> Download
                </Button>
                <Button 
                  onClick={() => handleViewPatient(selectedNote.patient_id)}
                >
                  View Patient Record
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </Layout>
  );
}
