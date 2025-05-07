import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, RefreshCw } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useAuth } from "@/contexts/AuthContext";
import { Info } from "lucide-react";
import { TemplateLibrary } from "./TemplateLibrary";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TemplateConfig } from "./GenerationTemplate";

export function GenerateForm() {
  const { toast } = useToast();
  const { user } = useAuth();
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [patientCount, setPatientCount] = useState("1");
  const [location, setLocation] = useState("Massachusetts");
  const [gender, setGender] = useState("");
  const [ageMin, setAgeMin] = useState("18");
  const [ageMax, setAgeMax] = useState("85");
  const [modules, setModules] = useState("");
  const [saveToDatabase, setSaveToDatabase] = useState(true);
  const [useAI, setUseAI] = useState(true);
  const [customInstructions, setCustomInstructions] = useState("");
  const [result, setResult] = useState<null | { success: boolean; message: string; data?: any }>(null);
  const [activeTab, setActiveTab] = useState("generate");
  
  // Get the current configuration for templates
  const getCurrentConfig = (): TemplateConfig => {
    return {
      name: "",
      description: "",
      patientCount,
      location,
      gender,
      ageMin,
      ageMax,
      modules,
      customInstructions
    };
  };
  
  // Apply a template to the form
  const handleApplyTemplate = (template: TemplateConfig) => {
    setPatientCount(template.patientCount);
    setLocation(template.location);
    setGender(template.gender);
    setAgeMin(template.ageMin);
    setAgeMax(template.ageMax);
    setModules(template.modules);
    setCustomInstructions(template.customInstructions);
    setActiveTab("generate");
    
    toast({
      title: "Template Applied",
      description: `"${template.name}" configuration has been applied.`
    });
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setIsGenerating(true);
      setResult(null);
      
      // Validate inputs
      const count = parseInt(patientCount);
      if (isNaN(count) || count < 1 || count > 10) {
        throw new Error("Patient count must be between 1-10");
      }
      
      const minAge = parseInt(ageMin);
      const maxAge = parseInt(ageMax);
      if (isNaN(minAge) || isNaN(maxAge) || minAge < 0 || maxAge > 120 || minAge > maxAge) {
        throw new Error("Please provide valid age range (0-120)");
      }
      
      // Call the Supabase Edge Function
      const { data, error } = await supabase.functions.invoke("generate-synthetic-data", {
        body: {
          patientCount: count,
          location,
          gender: gender || undefined,
          ageRange: { min: minAge, max: maxAge },
          modules: modules ? modules.split(",").map(m => m.trim()) : undefined,
          saveToDatabase,
          useAI,
          customInstructions: customInstructions || undefined,
        },
      });
      
      if (error) {
        throw new Error(`Error generating patients: ${error.message}`);
      }
      
      setResult({
        success: true,
        message: `Successfully generated ${count} patient(s)`,
        data,
      });
      
      toast({
        title: "Generation complete!",
        description: `Successfully generated ${count} patient record(s)`,
      });
      
    } catch (error: any) {
      console.error("Generation error:", error);
      setResult({
        success: false,
        message: error.message || "An error occurred during generation",
      });
      
      toast({
        variant: "destructive",
        title: "Generation failed",
        description: error.message || "An error occurred during generation",
      });
    } finally {
      setIsGenerating(false);
    }
  };
  
  return (
    <div className="space-y-6">
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="generate">Generate</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
        </TabsList>
        
        <TabsContent value="generate">
          <form onSubmit={handleSubmit} className="space-y-6">
            <Card>
              <CardHeader className="px-6">
                <h3 className="text-lg font-medium">Patient Data Generation</h3>
                {!user && (
                  <Alert variant="default" className="bg-yellow-50 border-yellow-200 text-yellow-800">
                    <Info className="h-4 w-4" />
                    <AlertDescription>
                      Sign in to save generated patient data to your account.
                    </AlertDescription>
                  </Alert>
                )}
              </CardHeader>
              <CardContent className="px-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="patientCount">Number of patients</Label>
                    <Input
                      id="patientCount"
                      type="number"
                      min="1"
                      max="10"
                      value={patientCount}
                      onChange={(e) => setPatientCount(e.target.value)}
                    />
                    <p className="text-sm text-muted-foreground">Generate 1-10 patients at once</p>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="location">Location</Label>
                    <Input
                      id="location"
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g. Massachusetts"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="gender">Gender (Optional)</Label>
                    <Select value={gender} onValueChange={setGender}>
                      <SelectTrigger id="gender">
                        <SelectValue placeholder="Any gender" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="any">Any gender</SelectItem>
                        <SelectItem value="M">Male</SelectItem>
                        <SelectItem value="F">Female</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="ageMin">Min age</Label>
                    <Input
                      id="ageMin"
                      type="number"
                      min="0"
                      max="120"
                      value={ageMin}
                      onChange={(e) => setAgeMin(e.target.value)}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="ageMax">Max age</Label>
                    <Input
                      id="ageMax"
                      type="number"
                      min="0"
                      max="120"
                      value={ageMax}
                      onChange={(e) => setAgeMax(e.target.value)}
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="modules">Modules (Optional)</Label>
                  <Input
                    id="modules"
                    type="text"
                    value={modules}
                    onChange={(e) => setModules(e.target.value)}
                    placeholder="e.g. allergies,asthma,diabetes (comma-separated)"
                  />
                  <p className="text-sm text-muted-foreground">
                    Leave empty for all modules, or specify comma-separated Synthea modules
                  </p>
                </div>
                
                <div className="flex flex-col gap-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox 
                      id="saveToDatabase" 
                      checked={saveToDatabase} 
                      onCheckedChange={(checked) => setSaveToDatabase(checked as boolean)}
                    />
                    <Label htmlFor="saveToDatabase">Save generated patients to database</Label>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Checkbox 
                      id="useAI" 
                      checked={useAI} 
                      onCheckedChange={(checked) => setUseAI(checked as boolean)}
                    />
                    <Label htmlFor="useAI">Use AI to enhance generated notes</Label>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="customInstructions">Custom AI Instructions (Optional)</Label>
                  <Textarea
                    id="customInstructions"
                    value={customInstructions}
                    onChange={(e) => setCustomInstructions(e.target.value)}
                    placeholder="E.g. Make notes more detailed, focus on cardiology findings, use layman terms..."
                    rows={3}
                  />
                </div>
                
                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={isGenerating}
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating...
                    </>
                  ) : (
                    <>
                      <RefreshCw className="mr-2 h-4 w-4" /> Generate Patient Data
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
            
            {result && (
              <Card>
                <CardHeader className="px-6">
                  <h3 className="text-lg font-medium">Result</h3>
                </CardHeader>
                <CardContent className="px-6">
                  {result.success ? (
                    <div className="space-y-2">
                      <p className="text-green-600">{result.message}</p>
                      {result.data && result.data.patients && (
                        <ul className="list-disc pl-5 space-y-1">
                          {result.data.patients.map((patient: any, index: number) => (
                            <li key={index}>
                              {patient.name} ({patient.gender}, {patient.age} years old) - MRN: {patient.mrn}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ) : (
                    <p className="text-red-600">{result.message}</p>
                  )}
                </CardContent>
              </Card>
            )}
          </form>
        </TabsContent>
        
        <TabsContent value="templates">
          {user ? (
            <TemplateLibrary
              currentConfig={getCurrentConfig()}
              onSelectTemplate={handleApplyTemplate}
            />
          ) : (
            <Card>
              <CardContent className="py-8">
                <div className="text-center space-y-3">
                  <Info className="h-12 w-12 text-muted-foreground mx-auto" />
                  <h3 className="text-lg font-medium">Sign In Required</h3>
                  <p className="text-muted-foreground max-w-md mx-auto">
                    You need to be signed in to create and use templates. Templates allow you to save and reuse generation configurations.
                  </p>
                  <Button onClick={() => window.location.href = '/auth'} className="mt-2">
                    Sign In / Register
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
