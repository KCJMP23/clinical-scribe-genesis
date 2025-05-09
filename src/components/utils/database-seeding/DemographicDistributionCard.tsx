
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { US_STATES } from "./us-states-data";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, TooltipProps } from 'recharts';
import { RegionalHealthStatistics } from "supabase/functions/generate-comprehensive-records/types/patient";
import { NameType, ValueType } from "recharts/types/component/DefaultTooltipContent";

interface DemographicDistributionCardProps {
  selectedState: string;
}

// Ensure US_STATES has the healthStatistics property
interface StateData {
  name: string;
  abbreviation: string;
  healthStatistics?: RegionalHealthStatistics;
  // Add any other properties that exist in the US_STATES data
  [key: string]: any; // Add index signature for additional properties
}

export function DemographicDistributionCard({ selectedState }: DemographicDistributionCardProps) {
  // Get regional health data from US_STATES
  const stateData = US_STATES.find(state => state.name === selectedState) as StateData;
  
  // Health prevalence data for the selected state
  const healthData = stateData?.healthStatistics || {
    heartDiseasePrevalence: 8.5,
    cancerPrevalence: 5.2,
    diabetesPrevalence: 10.8,
    hypertensionPrevalence: 30.1,
    obesityRate: 32.4
  } as RegionalHealthStatistics;
  
  // Prepare data for chart
  const chartData = [
    { name: 'Heart Disease', value: healthData.heartDiseasePrevalence },
    { name: 'Cancer', value: healthData.cancerPrevalence },
    { name: 'Diabetes', value: healthData.diabetesPrevalence },
    { name: 'Hypertension', value: healthData.hypertensionPrevalence },
    { name: 'Obesity', value: healthData.obesityRate }
  ];
  
  // Demographics data - placeholder, in a real implementation this would be from US census data
  const demographicsData = [
    { name: '0-20', value: 25 },
    { name: '21-40', value: 28 },
    { name: '41-60', value: 24 },
    { name: '61-80', value: 18 },
    { name: '81+', value: 5 }
  ];
  
  // Custom tooltip for the chart
  const CustomTooltip = ({ active, payload, label }: TooltipProps<ValueType, NameType>) => {
    if (active && payload && payload.length) {
      // Fix the type issue with toFixed by checking and converting as needed
      const value = payload[0].value;
      const displayValue = typeof value === 'number' ? value.toFixed(1) : value;
      
      return (
        <div className="bg-white dark:bg-gray-800 p-2 border rounded shadow-sm">
          <p className="font-medium">{`${label}: ${displayValue}%`}</p>
        </div>
      );
    }
    return null;
  };
  
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Regional Health Statistics: {selectedState}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h3 className="font-medium mb-2">Disease Prevalence (%)</h3>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ left: 20, right: 20 }}>
                <XAxis type="number" domain={[0, 'dataMax + 5']} />
                <YAxis dataKey="name" type="category" width={100} />
                <Tooltip content={<CustomTooltip />} />
                <Bar 
                  dataKey="value" 
                  fill="#3b82f6" 
                  radius={[0, 4, 4, 0]}
                  label={{ 
                    position: 'right', 
                    formatter: (value: number) => `${value.toFixed(1)}%`,
                    fill: '#6b7280',
                    fontSize: 12
                  }}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        
        <div>
          <h3 className="font-medium mb-2">Age Distribution (%)</h3>
          <div className="h-[180px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={demographicsData} margin={{ left: 20, right: 20 }}>
                <XAxis dataKey="name" />
                <YAxis domain={[0, 'dataMax + 5']} />
                <Tooltip content={<CustomTooltip />} />
                <Bar 
                  dataKey="value" 
                  fill="#10b981" 
                  radius={[4, 4, 0, 0]}
                  label={{ 
                    position: 'top', 
                    formatter: (value: number) => `${value}%`,
                    fill: '#6b7280',
                    fontSize: 12
                  }}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
