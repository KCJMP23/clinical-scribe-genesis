
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { usePatientDataGeneration, DataSource } from "./database-seeding/usePatientDataGeneration";
import { PatientCountInput } from "./database-seeding/PatientCountInput";
import { RichnessSlider } from "./database-seeding/RichnessSlider";
import { DataSourceSelect } from "./database-seeding/DataSourceSelect";
import { GenerationInfoAlert } from "./database-seeding/GenerationInfoAlert";
import { GenerateButton } from "./database-seeding/GenerateButton";
import { ResultsDisplay } from "./database-seeding/ResultsDisplay";
import { StateSelect } from "./database-seeding/StateSelect";
import { RealWorldDataToggle } from "./database-seeding/RealWorldDataToggle";
import { DemographicDistributionCard } from "./database-seeding/DemographicDistributionCard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Alert } from "@/components/ui/alert";
import { Loader2 } from "lucide-react";

export function DatabaseSeedScript() {
  const [patientCount, setPatientCount] = useState(5);
  const [recordRichness, setRecordRichness] = useState(10);
  const [dataSource, setDataSource] = useState<DataSource>("full");
  const [selectedState, setSelectedState] = useState("Massachusetts");
  const [useRealWorldStats, setUseRealWorldStats] = useState(true);
  const [activeTab, setActiveTab] = useState("basic");
  const [generationProgress, setGenerationProgress] = useState(0);
  const [generationStage, setGenerationStage] = useState("");
  
  const { loading, results, generatePatientData, progressData } = usePatientDataGeneration();

  // Update progress based on progressData
  useEffect(() => {
    if (progressData) {
      setGenerationProgress(progressData.progress);
      setGenerationStage(progressData.stage);
    }
  }, [progressData]);

  const handleSeedDatabase = async () => {
    setGenerationProgress(0);
    setGenerationStage("Initializing...");
    
    await generatePatientData({
      patientCount,
      recordRichness,
      dataSource,
      location: selectedState,
      useRealWorldStats
    });
  };

  // Function to determine which tab to automatically select after generation
  useEffect(() => {
    if (results) {
      setActiveTab("basic"); // Always return to basic tab after generation
    }
  }, [results]);

  return (
    <Card className="bg-background/70 backdrop-blur-md border-border">
      <CardHeader>
        <CardTitle>Rich Patient Data Generator</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {loading && (
          <div className="space-y-2 mb-4">
            <div className="flex justify-between text-sm">
              <span>{generationStage || "Processing..."}</span>
              <span>{generationProgress}%</span>
            </div>
            <Progress value={generationProgress} className="h-2" />
          </div>
        )}
        
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="basic">Basic</TabsTrigger>
            <TabsTrigger value="advanced">Advanced</TabsTrigger>
            <TabsTrigger value="demographics">Demographics</TabsTrigger>
          </TabsList>
          
          <TabsContent value="basic" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <PatientCountInput 
                patientCount={patientCount} 
                setPatientCount={setPatientCount} 
              />
              
              <RichnessSlider 
                recordRichness={recordRichness} 
                setRecordRichness={setRecordRichness} 
              />
            </div>
            
            <StateSelect
              selectedState={selectedState}
              setSelectedState={setSelectedState}
            />
            
            <RealWorldDataToggle
              useRealWorldStats={useRealWorldStats}
              setUseRealWorldStats={setUseRealWorldStats}
              selectedState={selectedState}
            />
          </TabsContent>
          
          <TabsContent value="advanced" className="space-y-6">
            <DataSourceSelect 
              dataSource={dataSource} 
              setDataSource={setDataSource} 
            />
            
            <GenerationInfoAlert />
          </TabsContent>
          
          <TabsContent value="demographics" className="space-y-6">
            <DemographicDistributionCard selectedState={selectedState} />
          </TabsContent>
        </Tabs>
        
        <GenerateButton 
          loading={loading} 
          onClick={handleSeedDatabase} 
        />
        
        {loading && (
          <Alert className="flex items-center justify-center py-3">
            <div className="flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              <p>
                {generationStage || "Generating patients..."} 
                ({Math.round(generationProgress)}%)
              </p>
            </div>
          </Alert>
        )}
        
        <ResultsDisplay results={results} />
      </CardContent>
    </Card>
  );
}
