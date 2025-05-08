
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { usePatientDataGeneration, DataSource } from "./database-seeding/usePatientDataGeneration";
import { PatientCountInput } from "./database-seeding/PatientCountInput";
import { RichnessSlider } from "./database-seeding/RichnessSlider";
import { DataSourceSelect } from "./database-seeding/DataSourceSelect";
import { GenerationInfoAlert } from "./database-seeding/GenerationInfoAlert";
import { GenerateButton } from "./database-seeding/GenerateButton";
import { ResultsDisplay } from "./database-seeding/ResultsDisplay";

export function DatabaseSeedScript() {
  const [patientCount, setPatientCount] = useState(5);
  const [recordRichness, setRecordRichness] = useState(10);
  const [dataSource, setDataSource] = useState<DataSource>("full");
  
  const { loading, results, generatePatientData } = usePatientDataGeneration();

  const handleSeedDatabase = async () => {
    await generatePatientData({
      patientCount,
      recordRichness,
      dataSource
    });
  };

  return (
    <Card className="bg-background/70 backdrop-blur-md border-border">
      <CardHeader>
        <CardTitle>Rich Patient Data Generator</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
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
        
        <DataSourceSelect 
          dataSource={dataSource} 
          setDataSource={setDataSource} 
        />
        
        <GenerationInfoAlert />
        
        <GenerateButton 
          loading={loading} 
          onClick={handleSeedDatabase} 
        />
        
        <ResultsDisplay results={results} />
      </CardContent>
    </Card>
  );
}
