
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getStateByName, getRegionalHealthData } from "./us-states-data";
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from "recharts";

interface DemographicDistributionCardProps {
  selectedState: string;
}

export function DemographicDistributionCard({ selectedState }: DemographicDistributionCardProps) {
  const stateData = getStateByName(selectedState);
  
  if (!stateData) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Regional Demographics</CardTitle>
          <CardDescription>No data available for the selected state</CardDescription>
        </CardHeader>
      </Card>
    );
  }
  
  const ethnicData = [
    { name: 'White', value: stateData.populationData.ethnicDistribution.white },
    { name: 'Black', value: stateData.populationData.ethnicDistribution.black },
    { name: 'Hispanic', value: stateData.populationData.ethnicDistribution.hispanic },
    { name: 'Asian', value: stateData.populationData.ethnicDistribution.asian },
    { name: 'Other', value: stateData.populationData.ethnicDistribution.other }
  ];
  
  const healthData = [
    { name: 'Diabetes', value: stateData.healthData.diabetesPrevalence, unit: '%' },
    { name: 'Hypertension', value: stateData.healthData.hypertensionPrevalence, unit: '%' },
    { name: 'Obesity', value: stateData.healthData.obesityRate, unit: '%' },
    { name: 'Heart Disease', value: stateData.healthData.heartDiseasePrevalence / 1000, unit: '%' },
    { name: 'Cancer', value: stateData.healthData.cancerPrevalence / 1000, unit: '%' },
  ];
  
  // Get regional data for comparison
  const regionalData = getRegionalHealthData(stateData.region);
  const nationalAverages = {
    diabetes: 10.5,
    hypertension: 32.3,
    obesity: 31.9,
    heartDisease: 163.5 / 1000,
    cancer: 152.4 / 1000
  };
  
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{selectedState} Demographics</CardTitle>
          <CardDescription>
            Population: {stateData.populationData.totalPopulation.toLocaleString()} | 
            Median Age: {stateData.populationData.medianAge} | 
            Region: {stateData.region}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium mb-2">Ethnic Distribution</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={ethnicData} layout="vertical">
                    <XAxis type="number" domain={[0, 100]} unit="%" />
                    <YAxis dataKey="name" type="category" width={80} />
                    <Tooltip formatter={(value) => [`${value}%`, 'Percentage']} />
                    <Bar dataKey="value" fill="#8884d8" name="Percentage" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
            
            <div>
              <h3 className="text-lg font-medium mb-2">Health Conditions Prevalence</h3>
              <p className="text-sm text-muted-foreground mb-2">
                Patient generation will reflect these prevalence rates when using real-world statistics
              </p>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={healthData}>
                    <XAxis dataKey="name" />
                    <YAxis unit="%" />
                    <Tooltip formatter={(value) => [`${value.toFixed(1)}%`, 'Prevalence']} />
                    <Legend />
                    <Bar dataKey="value" fill="#82ca9d" name="Prevalence" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-muted/30 rounded-md">
              <div>
                <h4 className="font-medium mb-1">Regional Comparison</h4>
                <p className="text-sm text-muted-foreground">
                  Obesity rate in {selectedState} is {stateData.healthData.obesityRate}% compared to the 
                  {stateData.region} regional average of {regionalData?.obesityRate.toFixed(1)}%
                </p>
              </div>
              <div>
                <h4 className="font-medium mb-1">National Comparison</h4>
                <p className="text-sm text-muted-foreground">
                  Diabetes prevalence in {selectedState} is {stateData.healthData.diabetesPrevalence}% compared to the
                  national average of {nationalAverages.diabetes}%
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>Disease Prevalence Effects</CardTitle>
          <CardDescription>
            How real-world statistics influence generated patient data
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <p>
              When generating synthetic patients in <strong>{selectedState}</strong>, the following real-world patterns
              will be represented:
            </p>
            
            <ul className="list-disc pl-5 space-y-2">
              {stateData.healthData.obesityRate > nationalAverages.obesity && (
                <li>Higher prevalence of obesity-related conditions</li>
              )}
              
              {stateData.healthData.diabetesPrevalence > nationalAverages.diabetes && (
                <li>Increased diabetes rates and related complications</li>
              )}
              
              {stateData.healthData.heartDiseasePrevalence > nationalAverages.heartDisease * 1000 && (
                <li>Higher incidence of cardiovascular disease</li>
              )}
              
              {stateData.populationData.medianAge > 40 && (
                <li>More age-related conditions due to older population (median age: {stateData.populationData.medianAge})</li>
              )}
              
              {stateData.region === "South" && (
                <li>Regional health patterns typical of the Southern United States</li>
              )}
              
              {stateData.region === "West" && stateData.name === "California" && (
                <li>Higher rates of skin cancer and environmental health conditions</li>
              )}
              
              {stateData.region === "Northeast" && (
                <li>Disease patterns consistent with urban Northeastern populations</li>
              )}
            </ul>
            
            <p className="text-sm text-muted-foreground mt-2">
              Data sources: CDC, U.S. Census Bureau, and NIH public health statistics
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
