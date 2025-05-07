
import { useState, useEffect } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { X, Save, Eye, PenSquare, AlertTriangle, Check } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { ClinicalEntityHighlighter } from "@/components/note-generation/ClinicalEntityHighlighter";

interface Note {
  id: string;
  patient_id: string;
  type: string;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
}

interface TabularNoteViewerProps {
  patientId: string;
}

export function TabularNoteViewer({ patientId }: TabularNoteViewerProps) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [openTabs, setOpenTabs] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState<Record<string, boolean>>({});
  const [editedContent, setEditedContent] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<Record<string, boolean>>({});
  const [extractedEntities, setExtractedEntities] = useState<Record<string, any[]>>({});
  const { toast } = useToast();

  // Maximum number of open tabs
  const MAX_TABS = 5;

  useEffect(() => {
    fetchNotes();
  }, [patientId]);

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

  const handleEntitiesExtracted = (noteId: string, entities: any[]) => {
    setExtractedEntities(prev => ({ ...prev, [noteId]: entities }));
  };

  // Extract clinical entities for a specific note
  const extractEntities = async (noteId: string) => {
    const note = notes.find(n => n.id === noteId);
    if (!note) return;
    
    try {
      const { data, error } = await supabase.functions.invoke("extract-clinical-entities", {
        body: { text: note.content },
      });
      
      if (error) throw error;
      
      if (data.entities) {
        handleEntitiesExtracted(noteId, data.entities);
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

  // Get the tab title
  const getTabTitle = (noteId: string) => {
    const note = notes.find(n => n.id === noteId);
    return note ? note.type : "Note";
  };

  // Get the active note
  const getActiveNote = () => {
    if (!activeTab) return null;
    return notes.find(n => n.id === activeTab) || null;
  };

  const activeNote = getActiveNote();

  return (
    <div className="w-full border rounded-md shadow">
      {/* Tab Bar */}
      <div className="bg-muted/30 border-b px-1">
        <div className="flex items-center overflow-x-auto gap-1 py-1">
          {openTabs.map(noteId => {
            const isActive = activeTab === noteId;
            const note = notes.find(n => n.id === noteId);
            const isEdited = editMode[noteId];
            
            return (
              <div 
                key={noteId}
                className={`flex items-center px-3 py-1.5 rounded-md text-sm cursor-pointer ${
                  isActive 
                    ? 'bg-white dark:bg-slate-800 shadow-sm border' 
                    : 'hover:bg-muted'
                }`}
                onClick={() => setActiveTab(noteId)}
              >
                <span className={`mr-1 ${isEdited ? 'text-amber-500' : ''}`}>
                  {note?.type || 'Note'}
                </span>
                <button 
                  className="ml-2 text-muted-foreground hover:text-foreground"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleCloseTab(noteId);
                  }}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
          
          {openTabs.length < MAX_TABS && (
            <div className="px-2 text-xs text-muted-foreground flex items-center">
              {openTabs.length === 0 ? 'Click a note below to open it' : `${MAX_TABS - openTabs.length} more tab(s) available`}
            </div>
          )}
          
          {openTabs.length >= MAX_TABS && (
            <div className="px-2 text-xs text-amber-500 flex items-center">
              <AlertTriangle className="h-3 w-3 mr-1" />
              Max tabs reached
            </div>
          )}
        </div>
      </div>
      
      {/* Tab Content */}
      <div className="min-h-[300px]">
        {activeNote ? (
          <div className="p-4">
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-medium text-lg">{activeNote.title}</h3>
              <div className="flex gap-2">
                {!editMode[activeTab!] && (
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => extractEntities(activeTab!)}
                    className="flex items-center gap-1.5"
                  >
                    <Eye className="h-4 w-4" />
                    Analyze
                  </Button>
                )}
                
                <Button 
                  variant={editMode[activeTab!] ? "secondary" : "outline"} 
                  size="sm"
                  onClick={() => toggleEditMode(activeTab!)}
                  className="flex items-center gap-1.5"
                >
                  {editMode[activeTab!] ? (
                    <>
                      <X className="h-4 w-4" />
                      Cancel
                    </>
                  ) : (
                    <>
                      <PenSquare className="h-4 w-4" />
                      Edit
                    </>
                  )}
                </Button>
                
                {editMode[activeTab!] && (
                  <Button 
                    variant="default" 
                    size="sm"
                    disabled={saving[activeTab!]}
                    onClick={() => handleSaveNote(activeTab!)}
                    className="flex items-center gap-1.5"
                  >
                    {saving[activeTab!] ? (
                      <>
                        <div className="animate-spin h-4 w-4" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4" />
                        Save
                      </>
                    )}
                  </Button>
                )}
              </div>
            </div>
            
            {editMode[activeTab!] ? (
              <Textarea
                value={editedContent[activeTab!]}
                onChange={(e) => handleContentChange(activeTab!, e.target.value)}
                className="min-h-[300px] font-mono text-sm"
              />
            ) : extractedEntities[activeTab!] ? (
              <ClinicalEntityHighlighter 
                content={activeNote.content}
                entities={extractedEntities[activeTab!]}
              />
            ) : (
              <div className="whitespace-pre-line">{activeNote.content}</div>
            )}
          </div>
        ) : (
          <div className="flex items-center justify-center h-full p-8 text-center text-muted-foreground">
            <div>
              No note selected. Click on a note below to open it.
            </div>
          </div>
        )}
      </div>
      
      {/* Available Notes List */}
      <div className="border-t p-4">
        <h4 className="font-medium mb-2">Available Notes ({notes.length})</h4>
        <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
          {notes.map(note => {
            const isOpen = openTabs.includes(note.id);
            const isActive = activeTab === note.id;
            
            return (
              <div 
                key={note.id} 
                className={`p-2 border rounded-md cursor-pointer hover:bg-muted/30 flex justify-between items-center ${
                  isActive ? 'bg-muted/50 border-primary' : ''
                }`}
                onClick={() => handleOpenTab(note.id)}
              >
                <div>
                  <div className="font-medium">{note.title}</div>
                  <div className="text-xs text-muted-foreground">
                    {note.type} • {new Date(note.created_at).toLocaleDateString()}
                  </div>
                </div>
                {isOpen && (
                  <div className="text-xs text-primary flex items-center">
                    <Check className="h-3 w-3 mr-1" />
                    Open
                  </div>
                )}
              </div>
            );
          })}
          
          {notes.length === 0 && (
            <div className="text-center text-muted-foreground p-4">
              No notes available for this patient.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
