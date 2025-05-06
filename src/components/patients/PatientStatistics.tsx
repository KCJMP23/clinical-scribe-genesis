
import React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent
} from "@/components/ui/chart";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from "recharts";
import { ChartBar, ChartPie } from "lucide-react";

interface PatientStatisticsProps {
  statistics: {
    ageDistribution?: Array<{
      range: string;
      count: number;
    }>;
    genderDistribution?: Array<{
      gender: string;
      count: number;
    }>;
    topConditions?: Array<{
      name: string;
      count: number;
    }>;
    topMedications?: Array<{
      name: string;
      count: number;
    }>;
  };
  className?: string;
}

const GENDER_COLORS = ['#3b82f6', '#ec4899', '#10b981']; // blue, pink, green
const CONDITION_COLORS = ['#8b5cf6', '#a78bfa', '#c4b5fd', '#ddd6fe', '#ede9fe'];
const MEDICATION_COLORS = ['#ec4899', '#f472b6', '#fbcfe8', '#fcdbeb'];
const AGE_COLORS = ['#60a5fa', '#93c5fd', '#bfdbfe', '#dbeafe', '#eff6ff', '#dbeafe', '#bfdbfe', '#93c5fd', '#60a5fa'];

const PatientStatistics: React.FC<PatientStatisticsProps> = ({ statistics, className }) => {
  // Default example data if none provided
  const defaultStats = {
    ageDistribution: [
      { range: "0-9", count: 12 },
      { range: "10-19", count: 18 },
      { range: "20-29", count: 22 },
      { range: "30-39", count: 28 },
      { range: "40-49", count: 32 },
      { range: "50-59", count: 25 },
      { range: "60-69", count: 20 },
      { range: "70-79", count: 15 },
      { range: "80+", count: 8 }
    ],
    genderDistribution: [
      { gender: "Male", count: 95 },
      { gender: "Female", count: 85 },
      { gender: "Other", count: 5 }
    ],
    topConditions: [
      { name: "Hypertension", count: 42 },
      { name: "Diabetes", count: 28 },
      { name: "Asthma", count: 18 },
      { name: "Depression", count: 15 },
      { name: "Anxiety", count: 12 }
    ],
    topMedications: [
      { name: "Lisinopril", count: 35 },
      { name: "Metformin", count: 25 },
      { name: "Albuterol", count: 20 },
      { name: "Sertraline", count: 18 }
    ]
  };

  const stats = statistics || defaultStats;

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Patient Statistics</CardTitle>
        <CardDescription>
          Analysis of patient demographics and medical data
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="demographics">
          <TabsList className="mb-4">
            <TabsTrigger value="demographics">Demographics</TabsTrigger>
            <TabsTrigger value="medical">Medical Data</TabsTrigger>
          </TabsList>
          
          <TabsContent value="demographics">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium mb-4 flex items-center gap-2">
                  <ChartPie className="h-5 w-5 text-muted-foreground" />
                  Gender Distribution
                </h4>
                <div className="h-64 w-full">
                  {stats.genderDistribution && (
                    <ChartContainer config={{ 
                      male: { color: "#3b82f6" },
                      female: { color: "#ec4899" },
                      other: { color: "#10b981" }
                    }}>
                      <PieChart>
                        <Pie
                          data={stats.genderDistribution}
                          cx="50%"
                          cy="50%"
                          labelLine={true}
                          outerRadius="80%"
                          innerRadius="40%"
                          dataKey="count"
                          nameKey="gender"
                          label={({ gender, count, percent }) => `${gender}: ${(percent * 100).toFixed(0)}%`}
                        >
                          {stats.genderDistribution.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={GENDER_COLORS[index % GENDER_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip content={<ChartTooltipContent />} />
                      </PieChart>
                    </ChartContainer>
                  )}
                </div>
              </div>
              
              <div>
                <h4 className="font-medium mb-4 flex items-center gap-2">
                  <ChartBar className="h-5 w-5 text-muted-foreground" />
                  Age Distribution
                </h4>
                <div className="h-64 w-full">
                  {stats.ageDistribution && (
                    <ChartContainer config={{ ageGroup: { color: "#3b82f6" } }}>
                      <BarChart
                        data={stats.ageDistribution}
                        margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
                      >
                        <XAxis dataKey="range" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="count" name="Patients" fill="#3b82f6">
                          {stats.ageDistribution.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={AGE_COLORS[index % AGE_COLORS.length]} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ChartContainer>
                  )}
                </div>
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="medical">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium mb-4 flex items-center gap-2">
                  <ChartBar className="h-5 w-5 text-muted-foreground" />
                  Top Conditions
                </h4>
                <div className="h-64 w-full">
                  {stats.topConditions && (
                    <ChartContainer config={{ condition: { color: "#8b5cf6" } }}>
                      <BarChart
                        data={stats.topConditions}
                        margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
                        layout="vertical"
                      >
                        <XAxis type="number" />
                        <YAxis dataKey="name" type="category" width={100} />
                        <Tooltip />
                        <Bar dataKey="count" name="Patients" fill="#8b5cf6">
                          {stats.topConditions.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={CONDITION_COLORS[index % CONDITION_COLORS.length]} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ChartContainer>
                  )}
                </div>
              </div>
              
              <div>
                <h4 className="font-medium mb-4 flex items-center gap-2">
                  <ChartBar className="h-5 w-5 text-muted-foreground" />
                  Top Medications
                </h4>
                <div className="h-64 w-full">
                  {stats.topMedications && (
                    <ChartContainer config={{ medication: { color: "#ec4899" } }}>
                      <BarChart
                        data={stats.topMedications}
                        margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
                        layout="vertical"
                      >
                        <XAxis type="number" />
                        <YAxis dataKey="name" type="category" width={100} />
                        <Tooltip />
                        <Bar dataKey="count" name="Prescriptions" fill="#ec4899">
                          {stats.topMedications.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={MEDICATION_COLORS[index % MEDICATION_COLORS.length]} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ChartContainer>
                  )}
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default PatientStatistics;
