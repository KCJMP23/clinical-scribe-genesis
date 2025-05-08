
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { TabBar } from "./TabBar";
import { NoteContent } from "./NoteContent";
import { NoteList } from "./NoteList";
import { SubTabBar } from "./SubTabBar";
import { Card } from "@/components/ui/card";

interface Note {
  id: string;
  patient_id: string;
  type: string;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
}

interface PatientInfo {
  id: string;
  first_name: string;
  last_name: string;
}

interface TabularNoteViewerProps {
  patientId: string;
}

type SubTab = 'notes' | 'medications' | 'conditions' | 'labs' | 'imaging';

export function TabularNoteViewer({ patientId }: TabularNoteViewerProps) {
  // Maximum number of open tabs
  const MAX_TABS = 5;

  const [notes, setNotes] = useState<Note[]>([]);
  const [openTabs, setOpenTabs] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<string | null>(null);
  const [activeSubTab, setActiveSubTab] = useState<SubTab>('notes');
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState<Record<string, boolean>>({});
  const [editedContent, setEditedContent] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<Record<string, boolean>>({});
  const [extractedEntities, setExtractedEntities] = useState<Record<string, any[]>>({});
  const [patientData, setPatientData] = useState<Record<string, PatientInfo>>({});
  const { toast } = useToast();

  // Create a map of note data for quick access
  const noteDataMap = notes.reduce((acc, note) => {
    const patient = patientData[note.patient_id];
    const patientName = patient ? `${patient.first_name} ${patient.last_name}` : undefined;
    
    acc[note.id] = { 
      type: note.type, 
      title: note.title,
      patientName
    };
    return acc;
  }, {} as Record<string, { type: string; title: string; patientName?: string }>);

  useEffect(() => {
    fetchNotes();
    fetchPatientInfo();
  }, [patientId]);

  const fetchPatientInfo = async () => {
    try {
      const { data, error } = await supabase
        .from('patients')
        .select('id, first_name, last_name')
        .eq('id', patientId)
        .single();
        
      if (error) throw error;
      
      if (data) {
        setPatientData(prev => ({
          ...prev,
          [data.id]: data
        }));
      }
    } catch (error: any) {
      console.error('Error fetching patient info:', error);
    }
  };

  const fetchNotes = async () => {
    try {
      setLoading(true);
      
      const { data, error } = await supabase
        .from('medical_notes')
        .select('*')
        .eq('patient_id', patientId)
        .order('created_at', { ascending: false });
        
      if (error) throw error;
      
      setNotes(data || []);
      
      // If we have notes and no active tab, set the first note as active
      if (data && data.length > 0 && !activeTab) {
        handleOpenTab(data[0].id);
      }
    } catch (error: any) {
      console.error('Error fetching notes:', error);
      toast({
        variant: "destructive",
        title: "Error fetching notes",
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleOpenTab = (noteId: string) => {
    // If tab is already open, just make it active
    if (openTabs.includes(noteId)) {
      setActiveTab(noteId);
      return;
    }
    
    // Check if we've reached maximum tabs
    if (openTabs.length >= MAX_TABS) {
      toast({
        title: "Maximum tabs reached",
        description: `Please close one or more tabs before opening a new one (maximum ${MAX_TABS} tabs).`,
        duration: 3000,
      });
      return;
    }
    
    // Find the note
    const note = notes.find(n => n.id === noteId);
    if (note) {
      // Add to open tabs
      setOpenTabs([...openTabs, noteId]);
      
      // Set as active tab
      setActiveTab(noteId);
      
      // Initialize edit state
      setEditMode(prev => ({ ...prev, [noteId]: false }));
      setEditedContent(prev => ({ ...prev, [noteId]: note.content }));

      // Reset to notes subtab when opening a new tab
      setActiveSubTab('notes');
    }
  };

  const handleCloseTab = (noteId: string) => {
    // Remove from open tabs
    const newOpenTabs = openTabs.filter(id => id !== noteId);
    setOpenTabs(newOpenTabs);
    
    // If we closed the active tab, set the first tab as active (if any)
    if (activeTab === noteId) {
      setActiveTab(newOpenTabs.length > 0 ? newOpenTabs[0] : null);
    }
    
    // Clean up edit state
    const newEditMode = { ...editMode };
    delete newEditMode[noteId];
    setEditMode(newEditMode);
    
    const newEditedContent = { ...editedContent };
    delete newEditedContent[noteId];
    setEditedContent(newEditedContent);
    
    // Clean up entities
    const newExtractedEntities = { ...extractedEntities };
    delete newExtractedEntities[noteId];
    setExtractedEntities(newExtractedEntities);
  };

  const toggleEditMode = (noteId: string) => {
    if (editMode[noteId]) {
      // Cancel edit - revert to original content
      const note = notes.find(n => n.id === noteId);
      if (note) {
        setEditedContent(prev => ({ ...prev, [noteId]: note.content }));
      }
    }
    
    setEditMode(prev => ({ ...prev, [noteId]: !prev[noteId] }));
    
    // Clear extracted entities when entering edit mode
    if (!editMode[noteId]) {
      const newExtractedEntities = { ...extractedEntities };
      delete newExtractedEntities[noteId];
      setExtractedEntities(newExtractedEntities);
    }
  };

  const handleContentChange = (noteId: string, content: string) => {
    setEditedContent(prev => ({ ...prev, [noteId]: content }));
  };

  const handleSaveNote = async (noteId: string) => {
    try {
      setSaving(prev => ({ ...prev, [noteId]: true }));
      
      const { error } = await supabase
        .from('medical_notes')
        .update({
          content: editedContent[noteId],
          updated_at: new Date().toISOString()
        })
        .eq('id', noteId);
        
      if (error) throw error;
      
      // Update local state
      setNotes(notes.map(note => 
        note.id === noteId 
          ? { ...note, content: editedContent[noteId], updated_at: new Date().toISOString() }
          : note
      ));
      
      // Exit edit mode
      setEditMode(prev => ({ ...prev, [noteId]: false }));
      
      toast({
        title: "Note updated",
        description: "The note has been successfully updated.",
      });
    } catch (error: any) {
      console.error('Error updating note:', error);
      toast({
        variant: "destructive",
        title: "Error updating note",
        description: error.message,
      });
    } finally {
      setSaving(prev => ({ ...prev, [noteId]: false }));
    }
  };

  const extractEntities = async (noteId: string) => {
    const note = notes.find(n => n.id === noteId);
    if (!note) return;
    
    try {
      const { data, error } = await supabase.functions.invoke("extract-clinical-entities", {
        body: { text: note.content },
      });
      
      if (error) throw error;
      
      if (data.entities) {
        setExtractedEntities(prev => ({ ...prev, [noteId]: data.entities }));
      }
    } catch (error: any) {
      console.error("Error extracting clinical entities:", error);
      toast({
        variant: "destructive",
        title: "Extraction failed",
        description: error.message,
      });
    }
  };

  // Get the active note
  const activeNote = activeTab ? notes.find(n => n.id === activeTab) || null : null;
  
  // Only show note content if the 'notes' subtab is active
  const showNoteContent = activeSubTab === 'notes';

  return (
    <Card className="w-full border rounded-md shadow">
      {/* Tab Bar */}
      <TabBar 
        openTabs={openTabs}
        activeTab={activeTab}
        maxTabs={MAX_TABS}
        noteData={noteDataMap}
        editMode={editMode}
        onTabActivate={setActiveTab}
        onTabClose={handleCloseTab}
      />
      
      {/* Tab Content */}
      <div className="min-h-[300px]">
        {activeTab && (
          <>
            {/* SubTab Bar */}
            <SubTabBar 
              activeSubTab={activeSubTab}
              onSelectSubTab={setActiveSubTab}
            />
            
            {/* Content based on active subtab */}
            {showNoteContent ? (
              <NoteContent 
                note={activeNote}
                isEditing={activeTab ? editMode[activeTab] : false}
                editedContent={activeTab ? editedContent[activeTab] || '' : ''}
                isSaving={activeTab ? saving[activeTab] || false : false}
                extractedEntities={activeTab ? extractedEntities[activeTab] : undefined}
                onContentChange={(content) => activeTab && handleContentChange(activeTab, content)}
                onToggleEdit={() => activeTab && toggleEditMode(activeTab)}
                onSave={() => activeTab && handleSaveNote(activeTab)}
                onExtractEntities={() => activeTab && extractEntities(activeTab)}
              />
            ) : (
              <div className="p-4 text-center">
                <p className="text-muted-foreground">
                  {activeSubTab === 'medications' && "Medications view is coming soon"}
                  {activeSubTab === 'conditions' && "Conditions view is coming soon"}
                  {activeSubTab === 'labs' && "Labs view is coming soon"}
                  {activeSubTab === 'imaging' && "Imaging view is coming soon"}
                </p>
              </div>
            )}
          </>
        )}

        {!activeTab && (
          <div className="flex items-center justify-center h-[300px] p-8 text-center text-muted-foreground">
            <div>
              No note selected. Click on a note below to open it.
            </div>
          </div>
        )}
      </div>
      
      {/* Available Notes List */}
      <NoteList 
        notes={notes}
        openTabs={openTabs}
        activeTab={activeTab}
        onNoteSelect={handleOpenTab}
      />
    </Card>
  );
}
