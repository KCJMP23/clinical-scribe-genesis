
import { useState } from "react";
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

export function DatabaseSeedScript() {
  const [patientCount, setPatientCount] = useState(5);
  const [recordRichness, setRecordRichness] = useState(10);
  const [dataSource, setDataSource] = useState<DataSource>("full");
  const [selectedState, setSelectedState] = useState("Massachusetts");
  const [useRealWorldStats, setUseRealWorldStats] = useState(true);
  const [activeTab, setActiveTab] = useState("basic");
  
  const { loading, results, generatePatientData } = usePatientDataGeneration();

  const handleSeedDatabase = async () => {
    await generatePatientData({
      patientCount,
      recordRichness,
      dataSource,
      location: selectedState,
      useRealWorldStats
    });
  };

  return (
    <Card className="bg-background/70 backdrop-blur-md border-border">
      <CardHeader>
        <CardTitle>Rich Patient Data Generator</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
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
        
        <ResultsDisplay results={results} />
      </CardContent>
    </Card>
  );
}
