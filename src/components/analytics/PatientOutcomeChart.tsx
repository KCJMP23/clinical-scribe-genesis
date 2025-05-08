
import React, { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { LoadingState } from "@/components/ui/loading-state";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { ChartPieIcon, TrendingUp } from "lucide-react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

interface PatientOutcomeChartProps {
  patientId?: string;
  chartType?: "bar" | "line" | "pie";
  metricType?: "progress" | "vitals" | "labs" | "medications";
  timeRange?: "week" | "month" | "quarter" | "year";
  title?: string;
  description?: string;
  className?: string;
}

// Chart color palette
const COLORS = [
  "#4287f5", // Primary blue
  "#42c9f5", // Light blue
  "#f54242", // Red
  "#f5a742", // Orange
  "#42f56f", // Green
  "#f542e6", // Pink
  "#8842f5", // Purple
];

export function PatientOutcomeChart({
  patientId,
  chartType = "line",
  metricType = "progress",
  timeRange = "month",
  title = "Patient Outcomes",
  description = "Visualization of patient health outcomes over time",
  className
}: PatientOutcomeChartProps) {
  const [loading, setLoading] = useState<boolean>(true);
  const [chartData, setChartData] = useState<any[]>([]);
  const [selectedMetric, setSelectedMetric] = useState<string>(metricType);
  const [selectedTimeRange, setSelectedTimeRange] = useState<string>(timeRange);
  const [selectedChartType, setSelectedChartType] = useState<string>(chartType);
  const { toast } = useToast();

  // Mock data for demonstration purposes
  const generateMockData = (type: string, range: string) => {
    const data: any[] = [];
    
    if (type === "progress") {
      // Generate progress data (treatment adherence, symptom improvement)
      const intervals = range === "week" ? 7 : range === "month" ? 30 : range === "quarter" ? 90 : 365;
      const step = intervals > 30 ? 7 : 1; // Weekly points for quarters and years
      
      const startValue = 60 + Math.floor(Math.random() * 20);
      let currentValue = startValue;
      
      for (let i = 0; i < intervals; i += step) {
        // General trend upward with some variation
        const change = Math.random() * 10 - 3; // Bias towards improvement
        currentValue = Math.max(0, Math.min(100, currentValue + change));
        
        const date = new Date();
        date.setDate(date.getDate() - (intervals - i));
        
        data.push({
          date: date.toISOString().split('T')[0],
          adherence: Math.min(100, currentValue),
          improvement: Math.min(100, currentValue * 0.9 + Math.random() * 15),
        });
      }
    } else if (type === "vitals") {
      // Generate vitals data (HR, BP, temp)
      const intervals = range === "week" ? 7 : range === "month" ? 10 : range === "quarter" ? 12 : 24;
      
      for (let i = 0; i < intervals; i++) {
        const date = new Date();
        date.setDate(date.getDate() - (intervals - i) * (range === "week" ? 1 : range === "month" ? 3 : range === "quarter" ? 7 : 15));
        
        data.push({
          date: date.toISOString().split('T')[0],
          "Heart Rate": 60 + Math.floor(Math.random() * 30),
          "Systolic BP": 110 + Math.floor(Math.random() * 30),
          "Diastolic BP": 70 + Math.floor(Math.random() * 15),
          "Temperature": 97.5 + Math.random() * 1.5,
        });
      }
    } else if (type === "labs") {
      // Generate labs data (glucose, cholesterol, etc)
      const intervals = range === "week" ? 2 : range === "month" ? 4 : range === "quarter" ? 6 : 12;
      
      for (let i = 0; i < intervals; i++) {
        const date = new Date();
        const daysAgo = (intervals - i) * (range === "week" ? 3 : range === "month" ? 7 : range === "quarter" ? 15 : 30);
        date.setDate(date.getDate() - daysAgo);
        
        data.push({
          date: date.toISOString().split('T')[0],
          "Glucose": 80 + Math.floor(Math.random() * 60),
          "Cholesterol": 150 + Math.floor(Math.random() * 50),
          "Hemoglobin": 13 + Math.random() * 2,
          "WBC": 5 + Math.random() * 3,
        });
      }
    } else if (type === "medications") {
      // Generate medication response data
      // For pie chart
      if (selectedChartType === "pie") {
        return [
          { name: "Very Effective", value: 45 },
          { name: "Moderately Effective", value: 30 },
          { name: "Slightly Effective", value: 15 },
          { name: "No Effect", value: 8 },
          { name: "Adverse Effect", value: 2 },
        ];
      }
      
      // For line/bar charts
      const intervals = range === "week" ? 7 : range === "month" ? 4 : range === "quarter" ? 12 : 24;
      const step = range === "week" ? 1 : range === "month" ? 7 : 15;
      
      for (let i = 0; i < intervals; i++) {
        const date = new Date();
        date.setDate(date.getDate() - i * step);
        
        data.push({
          date: date.toISOString().split('T')[0],
          "Efficacy": Math.min(100, 60 + Math.floor(Math.random() * 30 + i/2)),
          "Adherence": Math.min(100, 80 + Math.floor(Math.random() * 15) - i/4),
          "Side Effects": Math.max(0, 20 - i/3 + Math.floor(Math.random() * 10)),
        });
      }
    }
    
    return data.reverse();
  };

  // Fetch actual data from the database
  const fetchData = async () => {
    setLoading(true);
    
    try {
      // In a real implementation, we would fetch actual patient data
      // but for now we'll use mock data
      if (patientId) {
        // If we have a patient ID, we could fetch real data
        console.log(`Fetching ${selectedMetric} data for patient ${patientId}`);
        
        // Simulating API delay
        await new Promise(resolve => setTimeout(resolve, 800));
      }
      
      // Use mock data for demonstration
      const mockData = generateMockData(selectedMetric, selectedTimeRange);
      setChartData(mockData);
    } catch (error: any) {
      console.error("Error fetching outcome data:", error);
      toast({
        variant: "destructive",
        title: "Failed to load patient outcomes",
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  // Handle chart type change
  useEffect(() => {
    fetchData();
  }, [selectedMetric, selectedTimeRange, selectedChartType]);

  // Render different chart types
  const renderChart = () => {
    if (loading) {
      return <div className="flex items-center justify-center h-64"><LoadingState /></div>;
    }
    
    if (!chartData.length) {
      return <div className="text-center text-muted-foreground h-64 flex items-center justify-center">No data available</div>;
    }
    
    if (selectedChartType === "pie") {
      // For pie charts, we need different data structure
      const pieData = selectedMetric === "medications" 
        ? chartData 
        : Object.keys(chartData[0])
            .filter(key => key !== "date")
            .map(key => ({ 
              name: key, 
              value: chartData.reduce((sum, item) => sum + (item[key] || 0), 0) / chartData.length 
            }));
      
      return (
        <ResponsiveContainer width="100%" height={350}>
          <PieChart>
            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              labelLine={false}
              outerRadius={130}
              fill="#8884d8"
              dataKey="value"
              label={({name, percent}) => `${name}: ${(percent * 100).toFixed(0)}%`}
            >
              {pieData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip formatter={(value) => [`${value}`, ``]} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      );
    } else if (selectedChartType === "bar") {
      const keys = Object.keys(chartData[0]).filter(key => key !== "date");
      
      return (
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
            <XAxis 
              dataKey="date" 
              tick={{fontSize: 12}}
              tickFormatter={(date) => {
                if (selectedTimeRange === "week") return date.split("-")[2]; // Day
                return date.split("-").slice(1).join("/"); // MM/DD
              }}
            />
            <YAxis />
            <Tooltip />
            <Legend />
            {keys.map((key, index) => (
              <Bar 
                key={key} 
                dataKey={key} 
                fill={COLORS[index % COLORS.length]} 
                name={key}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      );
    } else {
      // Default: line chart
      const keys = Object.keys(chartData[0]).filter(key => key !== "date");
      
      return (
        <ResponsiveContainer width="100%" height={350}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
            <XAxis 
              dataKey="date" 
              tick={{fontSize: 12}}
              tickFormatter={(date) => {
                if (selectedTimeRange === "week") return date.split("-")[2]; // Day
                return date.split("-").slice(1).join("/"); // MM/DD
              }}
            />
            <YAxis domain={[0, 'auto']} />
            <Tooltip />
            <Legend />
            {keys.map((key, index) => (
              <Line
                key={key}
                type="monotone"
                dataKey={key}
                stroke={COLORS[index % COLORS.length]}
                name={key}
                strokeWidth={2}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      );
    }
  };

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-brand-bright-blue" />
            <CardTitle className="text-lg">{title}</CardTitle>
          </div>
          <div className="flex items-center gap-2">
            <Select 
              value={selectedChartType} 
              onValueChange={setSelectedChartType}
            >
              <SelectTrigger className="w-[110px]">
                <SelectValue placeholder="Chart Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="line">Line Chart</SelectItem>
                <SelectItem value="bar">Bar Chart</SelectItem>
                <SelectItem value="pie">Pie Chart</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="mb-4 flex flex-wrap gap-2">
          <Select 
            value={selectedMetric} 
            onValueChange={setSelectedMetric}
          >
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="Metric" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="progress">Treatment Progress</SelectItem>
              <SelectItem value="vitals">Vital Signs</SelectItem>
              <SelectItem value="labs">Lab Results</SelectItem>
              <SelectItem value="medications">Medication Response</SelectItem>
            </SelectContent>
          </Select>
          
          <Select 
            value={selectedTimeRange} 
            onValueChange={setSelectedTimeRange}
          >
            <SelectTrigger className="w-[130px]">
              <SelectValue placeholder="Time Range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">Last Week</SelectItem>
              <SelectItem value="month">Last Month</SelectItem>
              <SelectItem value="quarter">Last Quarter</SelectItem>
              <SelectItem value="year">Last Year</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        {renderChart()}
      </CardContent>
    </Card>
  );
}
