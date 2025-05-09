
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { PatientOutcomeChart } from "@/components/analytics/PatientOutcomeChart";

interface PatientAnalyticsDashboardProps {
  patientId: string;
}

export function PatientAnalyticsDashboard({ patientId }: PatientAnalyticsDashboardProps) {
  return (
    <div className="mb-6">
      <Tabs defaultValue="outcomes" className="w-full">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-semibold">Patient Analytics</h2>
          <TabsList>
            <TabsTrigger value="outcomes">Outcomes</TabsTrigger>
            <TabsTrigger value="timeline">Timeline</TabsTrigger>
            <TabsTrigger value="medications">Medications</TabsTrigger>
          </TabsList>
        </div>
        
        <TabsContent value="outcomes" className="mt-0">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <PatientOutcomeChart 
              patientId={patientId}
              title="Treatment Progress" 
              description="Patient treatment adherence and symptom improvement"
              chartType="line"
              metricType="progress"
            />
            <PatientOutcomeChart 
              patientId={patientId}
              title="Vital Signs" 
              description="Trends in patient vital sign measurements"
              chartType="line"
              metricType="vitals"
            />
          </div>
        </TabsContent>
        
        <TabsContent value="timeline" className="mt-0">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <PatientOutcomeChart 
              patientId={patientId}
              title="Lab Results" 
              description="Trends in key laboratory metrics"
              chartType="bar"
              metricType="labs"
              timeRange="quarter"
            />
            <Card>
              <CardContent className="pt-6">
                <p className="text-muted-foreground text-center h-64 flex items-center justify-center">
                  Timeline visualization coming soon
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        <TabsContent value="medications" className="mt-0">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <PatientOutcomeChart 
              patientId={patientId}
              title="Medication Efficacy" 
              description="Medication response over time"
              chartType="line"
              metricType="medications"
              timeRange="month"
            />
            <PatientOutcomeChart 
              patientId={patientId}
              title="Medication Response" 
              description="Overall medication effectiveness"
              chartType="pie"
              metricType="medications"
            />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
