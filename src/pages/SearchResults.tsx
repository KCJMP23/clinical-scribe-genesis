
import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Search, FileText, User, Pill, Activity } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface SearchResult {
  id: string;
  type: 'patient' | 'note' | 'medication' | 'condition';
  title: string;
  description: string;
  path: string;
  matchedContent?: string;
}

export default function SearchResults() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [searchTerm, setSearchTerm] = useState(query);
  const [activeTab, setActiveTab] = useState('all');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (query) {
      performSearch(query);
    } else {
      setResults([]);
      setLoading(false);
    }
  }, [query]);

  const performSearch = async (searchQuery: string) => {
    setLoading(true);

    try {
      // Search patients
      const { data: patients } = await supabase
        .from("patients")
        .select("id, first_name, last_name, mrn, gender, date_of_birth")
        .or(`first_name.ilike.%${searchQuery}%,last_name.ilike.%${searchQuery}%,mrn.ilike.%${searchQuery}%`)
        .limit(10);

      // Search medical notes
      const { data: notes } = await supabase
        .from("medical_notes")
        .select("id, title, content, type, patient_id, created_at")
        .or(`title.ilike.%${searchQuery}%,content.ilike.%${searchQuery}%`)
        .limit(10);

      // Search medications
      const { data: medications } = await supabase
        .from("medications")
        .select("id, name, dosage, patient_id")
        .or(`name.ilike.%${searchQuery}%,dosage.ilike.%${searchQuery}%`)
        .limit(10);

      // Search conditions
      const { data: conditions } = await supabase
        .from("conditions")
        .select("id, name, status, patient_id")
        .or(`name.ilike.%${searchQuery}%,status.ilike.%${searchQuery}%`)
        .limit(10);

      // Format results
      const formattedResults: SearchResult[] = [
        ...(patients || []).map((patient) => ({
          id: patient.id,
          type: 'patient' as const,
          title: `${patient.first_name} ${patient.last_name}`,
          description: `MRN: ${patient.mrn} | ${patient.gender} | DOB: ${new Date(patient.date_of_birth).toLocaleDateString()}`,
          path: `/patient/${patient.id}`,
        })),
        ...(notes || []).map((note) => ({
          id: note.id,
          type: 'note' as const,
          title: note.title || 'Untitled Note',
          description: `${note.type} | ${new Date(note.created_at).toLocaleDateString()}`,
          path: `/patient/${note.patient_id}?note=${note.id}`,
          matchedContent: highlightText(note.content, searchQuery),
        })),
        ...(medications || []).map((medication) => ({
          id: medication.id,
          type: 'medication' as const,
          title: medication.name,
          description: `Dosage: ${medication.dosage}`,
          path: `/patient/${medication.patient_id}`,
        })),
        ...(conditions || []).map((condition) => ({
          id: condition.id,
          type: 'condition' as const,
          title: condition.name,
          description: `Status: ${condition.status}`,
          path: `/patient/${condition.patient_id}`,
        })),
      ];

      setResults(formattedResults);
      setLoading(false);
    } catch (error) {
      console.error("Error performing search:", error);
      setLoading(false);
    }
  };

  const highlightText = (text: string, query: string): string => {
    if (!text) return '';
    
    const regex = new RegExp(`(${query})`, 'gi');
    
    // Find the context around the match
    const matchIndex = text.toLowerCase().indexOf(query.toLowerCase());
    if (matchIndex >= 0) {
      const start = Math.max(0, matchIndex - 50);
      const end = Math.min(text.length, matchIndex + query.length + 50);
      return text.substring(start, end);
    }
    
    return text.substring(0, 100) + '...';
  };

  const handleSearch = () => {
    setSearchParams({ q: searchTerm });
  };

  const filteredResults = activeTab === 'all' 
    ? results 
    : results.filter(result => result.type === activeTab);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold mb-2">Search Results</h1>
        <p className="text-muted-foreground mb-4">
          {results.length} results found for "{query}"
        </p>
        
        <div className="flex gap-2">
          <Input 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search patients, notes, and records..."
            className="flex-1"
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSearch();
            }}
          />
          <Button onClick={handleSearch}>
            <Search className="mr-2 h-4 w-4" />
            Search
          </Button>
        </div>
      </div>
      
      <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">All Results</TabsTrigger>
          <TabsTrigger value="patient">Patients</TabsTrigger>
          <TabsTrigger value="note">Notes</TabsTrigger>
          <TabsTrigger value="medication">Medications</TabsTrigger>
          <TabsTrigger value="condition">Conditions</TabsTrigger>
        </TabsList>
        
        <TabsContent value={activeTab} className="mt-4">
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="animate-pulse">
                  <CardHeader>
                    <div className="h-5 w-48 bg-muted rounded"></div>
                    <div className="h-4 w-32 bg-muted rounded"></div>
                  </CardHeader>
                  <CardContent>
                    <div className="h-10 bg-muted rounded"></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredResults.length > 0 ? (
            <div className="space-y-4">
              {filteredResults.map((result) => (
                <Card key={result.id} className="overflow-hidden">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="flex items-center">
                          {result.type === 'patient' && <User className="mr-2 h-5 w-5 text-blue-500" />}
                          {result.type === 'note' && <FileText className="mr-2 h-5 w-5 text-green-500" />}
                          {result.type === 'medication' && <Pill className="mr-2 h-5 w-5 text-orange-500" />}
                          {result.type === 'condition' && <Activity className="mr-2 h-5 w-5 text-red-500" />}
                          {result.title}
                        </CardTitle>
                        <CardDescription>{result.description}</CardDescription>
                      </div>
                      <Button variant="secondary" size="sm" onClick={() => navigate(result.path)}>
                        View
                      </Button>
                    </div>
                  </CardHeader>
                  {result.matchedContent && (
                    <CardContent className="pt-2">
                      <div className="bg-muted/50 p-3 rounded-md text-sm">
                        <div dangerouslySetInnerHTML={{ 
                          __html: result.matchedContent.replace(
                            new RegExp(`(${query})`, 'gi'), 
                            '<mark class="bg-yellow-200 px-0.5 rounded">$1</mark>'
                          )
                        }} />
                      </div>
                    </CardContent>
                  )}
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <FileText className="mx-auto h-12 w-12 text-muted-foreground" />
              <h3 className="mt-4 text-lg font-medium">No results found</h3>
              <p className="text-muted-foreground mt-1">
                Try adjusting your search terms or filters
              </p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
