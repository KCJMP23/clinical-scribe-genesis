
import { useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { SeedResults } from "./usePatientDataGeneration";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Download, CheckCircle } from "lucide-react";
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip,
  Legend 
} from "recharts";
import { EnhancedData } from "supabase/functions/generate-comprehensive-records/types/patient";

interface ResultsDisplayProps {
  results: SeedResults;
}

export function ResultsDisplay({ results }: ResultsDisplayProps) {
  const [activeTab, setActiveTab] = useState("summary");

  if (!results) return null;

  // Aggregate data for visualization
  const conditionCounts: Record<string, number> = {};
  const totalPatients = results.patients.length;
  let totalConditions = 0;
  let totalMedications = 0;
  let totalLabs = 0;
  let totalImaging = 0;
  let totalNotes = 0;

  // Process enhanced data if available
  if (results.enhancedData && results.enhancedData.length > 0) {
    results.enhancedData.forEach(record => {
      const addedData = record.addedData as EnhancedData;
      
      totalConditions += addedData?.conditions || 0;
      totalMedications += addedData?.medications || 0;
      totalLabs += addedData?.labs || 0;
      totalImaging += addedData?.imaging || 0;
      totalNotes += addedData?.notes || 0;
    });
  }

  // Generate data for charts
  const recordTypesChartData = [
    { name: 'Conditions', value: totalConditions },
    { name: 'Medications', value: totalMedications },
    { name: 'Labs', value: totalLabs },
    { name: 'Imaging', value: totalImaging },
    { name: 'Notes', value: totalNotes }
  ];

  // Colors for pie chart
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

  // Handle JSON download
  const handleDownloadResults = () => {
    const resultsData = JSON.stringify(results, null, 2);
    const blob = new Blob([resultsData], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement("a");
    a.href = url;
    a.download = "generation-results.json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <Alert className="bg-green-50 border-green-200 text-green-800">
        <CheckCircle className="h-4 w-4" />
        <AlertTitle>Database Seeded Successfully</AlertTitle>
        <AlertDescription>
          <p>Created {results.patientCount} patient records with rich clinical data.</p>
        </AlertDescription>
      </Alert>
      
      <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-4">
        <TabsList>
          <TabsTrigger value="summary">Summary</TabsTrigger>
          <TabsTrigger value="patients">Patient List</TabsTrigger>
          <TabsTrigger value="statistics">Statistics</TabsTrigger>
        </TabsList>
        
        <TabsContent value="summary">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg">Generation Summary</CardTitle>
              <Button variant="outline" size="sm" onClick={handleDownloadResults}>
                <Download className="h-4 w-4 mr-2" /> Download Results
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <StatCard
                    title="Patients"
                    value={results.patients.length}
                    description="Total patients generated"
                  />
                  <StatCard
                    title="Clinical Data Points"
                    value={totalConditions + totalMedications + totalLabs + totalImaging + totalNotes}
                    description="Total clinical entries created"
                  />
                  <StatCard
                    title="Data Per Patient"
                    value={(totalConditions + totalMedications + totalLabs + totalImaging + totalNotes) / 
                      (results.patients.length || 1)}
                    description="Average data points per patient"
                    valueFormatter={(val) => val.toFixed(1)}
                  />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                  <div>
                    <h3 className="font-medium mb-4">Record Distribution</h3>
                    <div className="h-[240px] flex items-center justify-center">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={recordTypesChartData}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            outerRadius={80}
                            fill="#8884d8"
                            dataKey="value"
                            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                          >
                            {recordTypesChartData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="font-medium mb-4">Generated Data Overview</h3>
                    <div className="h-[240px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={recordTypesChartData}
                          margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                        >
                          <XAxis dataKey="name" />
                          <YAxis />
                          <Tooltip />
                          <Bar dataKey="value" fill="#8884d8" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="patients">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Generated Patients</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="border rounded-md">
                <table className="min-w-full divide-y">
                  <thead>
                    <tr className="bg-muted">
                      <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Name</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">MRN</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Added Data</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y">
                    {results.patients.map((patient: any, index: number) => {
                      const patientData = results.enhancedData[index]?.addedData as EnhancedData;
                      
                      return (
                        <tr key={index} className="text-sm">
                          <td className="px-4 py-2">{patient.name}</td>
                          <td className="px-4 py-2">{patient.mrn}</td>
                          <td className="px-4 py-2">
                            {patientData ? (
                              <ul className="list-disc pl-5">
                                <li>{patientData.conditions || 0} conditions</li>
                                <li>{patientData.medications || 0} medications</li>
                                <li>{patientData.labs || 0} labs</li>
                                <li>{patientData.imaging || 0} imaging studies</li>
                                <li>{patientData.notes || 0} notes</li>
                              </ul>
                            ) : (
                              "No enhanced data"
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="statistics">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Data Statistics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div>
                  <h3 className="font-medium mb-2">Total Records by Type</h3>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={recordTypesChartData}
                        margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                      >
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar 
                          dataKey="value" 
                          fill="#3b82f6" 
                          radius={[4, 4, 0, 0]}
                          label={{ 
                            position: 'top', 
                            formatter: (value: number) => `${value}`,
                            fill: '#6b7280',
                            fontSize: 12
                          }}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

// Helper component for stats cards
function StatCard({ 
  title, 
  value, 
  description,
  valueFormatter = (val) => val.toString()
}: { 
  title: string; 
  value: number; 
  description: string;
  valueFormatter?: (val: number) => string;
}) {
  return (
    <div className="bg-muted/40 rounded-lg p-4">
      <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
      <p className="text-3xl font-bold mt-1">{valueFormatter(value)}</p>
      <p className="text-xs text-muted-foreground mt-1">{description}</p>
    </div>
  );
}
