
import { useState } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Loader2, Database, Search, ExternalLink, Code, ArrowRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function BigQueryIntegration() {
  const [query, setQuery] = useState<string>("");
  const [results, setResults] = useState<any[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [queryTab, setQueryTab] = useState<string>("builder");
  const { toast } = useToast();
  
  // Query builder state
  const [tableName, setTableName] = useState<string>("patients");
  const [selectedFields, setSelectedFields] = useState<string[]>(["patient_id", "name", "dob"]);
  const [whereClause, setWhereClause] = useState<string>("");
  const [limit, setLimit] = useState<number>(10);

  const handleRunQuery = async () => {
    // This function would normally call your backend API to run a BigQuery
    // For demo purposes, we'll simulate a response

    setLoading(true);
    setError(null);
    setResults(null);
    
    try {
      // Since we don't have a real BigQuery backend, we'll simulate a response
      // In a real implementation, this would be a fetch call to your API
      await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate API call
      
      // Simulate results based on the query
      let demoResults: any[] = [];
      
      if (query.toLowerCase().includes("patient") || tableName === "patients") {
        demoResults = [
          { patient_id: "123", name: "John Smith", dob: "1975-05-12", gender: "Male" },
          { patient_id: "124", name: "Sarah Johnson", dob: "1982-09-23", gender: "Female" },
          { patient_id: "125", name: "Robert Davis", dob: "1968-02-14", gender: "Male" },
          { patient_id: "126", name: "Maria Garcia", dob: "1990-11-30", gender: "Female" },
          { patient_id: "127", name: "James Wilson", dob: "1954-07-19", gender: "Male" }
        ];
        
        // Filter by name if specified in where clause
        if (whereClause && whereClause.toLowerCase().includes("name")) {
          const nameMatch = whereClause.match(/'([^']+)'/);
          if (nameMatch) {
            const searchName = nameMatch[1].toLowerCase();
            demoResults = demoResults.filter(r => 
              r.name.toLowerCase().includes(searchName)
            );
          }
        }
      } else if (query.toLowerCase().includes("medication") || tableName === "medications") {
        demoResults = [
          { medication_id: "m1", patient_id: "123", name: "Lisinopril", dosage: "10mg", frequency: "daily" },
          { medication_id: "m2", patient_id: "123", name: "Metformin", dosage: "500mg", frequency: "twice daily" },
          { medication_id: "m3", patient_id: "124", name: "Atorvastatin", dosage: "20mg", frequency: "daily" },
          { medication_id: "m4", patient_id: "125", name: "Levothyroxine", dosage: "75mcg", frequency: "daily" },
          { medication_id: "m5", patient_id: "126", name: "Amlodipine", dosage: "5mg", frequency: "daily" }
        ];
      } else if (query.toLowerCase().includes("diagnos") || tableName === "diagnoses") {
        demoResults = [
          { diagnosis_id: "d1", patient_id: "123", code: "I10", description: "Essential hypertension", date: "2023-01-15" },
          { diagnosis_id: "d2", patient_id: "123", code: "E11.9", description: "Type 2 diabetes mellitus without complications", date: "2023-01-15" },
          { diagnosis_id: "d3", patient_id: "124", code: "J45.909", description: "Unspecified asthma, uncomplicated", date: "2022-11-03" },
          { diagnosis_id: "d4", patient_id: "125", code: "M17.0", description: "Bilateral primary osteoarthritis of knee", date: "2022-09-22" },
          { diagnosis_id: "d5", patient_id: "126", code: "F41.1", description: "Generalized anxiety disorder", date: "2023-02-10" }
        ];
      } else {
        // Default empty result
        demoResults = [];
      }
      
      // Apply limit
      demoResults = demoResults.slice(0, limit);
      
      setResults(demoResults);
      
      toast({
        title: "Query executed successfully",
        description: `Found ${demoResults.length} results`,
      });
    } catch (err: any) {
      console.error("Query error:", err);
      setError(err.message || "An error occurred while running the query");
      
      toast({
        variant: "destructive",
        title: "Query failed",
        description: err.message || "An error occurred while running the query",
      });
    } finally {
      setLoading(false);
    }
  };

  const buildQuery = () => {
    const fields = selectedFields.join(", ");
    let sql = `SELECT ${fields} FROM \`project.dataset.${tableName}\``;
    
    if (whereClause) {
      sql += ` WHERE ${whereClause}`;
    }
    
    if (limit) {
      sql += ` LIMIT ${limit}`;
    }
    
    return sql;
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center">
          <Database className="mr-2 h-5 w-5" />
          BigQuery Data Explorer
        </CardTitle>
        <CardDescription>
          Query healthcare data stored in Google BigQuery
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Tabs value={queryTab} onValueChange={setQueryTab} className="w-full">
          <TabsList className="w-full">
            <TabsTrigger value="builder" className="flex-1">Query Builder</TabsTrigger>
            <TabsTrigger value="sql" className="flex-1">SQL Editor</TabsTrigger>
          </TabsList>
          
          <TabsContent value="builder" className="space-y-4 pt-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Table</label>
              <div className="flex gap-2">
                <Button
                  variant={tableName === "patients" ? "default" : "outline"}
                  onClick={() => setTableName("patients")}
                  className="flex-1"
                >
                  Patients
                </Button>
                <Button
                  variant={tableName === "medications" ? "default" : "outline"}
                  onClick={() => setTableName("medications")}
                  className="flex-1"
                >
                  Medications
                </Button>
                <Button
                  variant={tableName === "diagnoses" ? "default" : "outline"}
                  onClick={() => setTableName("diagnoses")}
                  className="flex-1"
                >
                  Diagnoses
                </Button>
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Where Clause (optional)</label>
              <Input
                placeholder="e.g., name LIKE 'John%'"
                value={whereClause}
                onChange={(e) => setWhereClause(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Example: name LIKE 'John%' or patient_id = '123'
              </p>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Result Limit</label>
              <Input
                type="number"
                min={1}
                max={1000}
                value={limit}
                onChange={(e) => setLimit(parseInt(e.target.value) || 10)}
              />
            </div>
            
            <Alert className="bg-muted">
              <Code className="h-4 w-4" />
              <AlertTitle>Generated SQL</AlertTitle>
              <AlertDescription className="font-mono text-xs">
                {buildQuery()}
              </AlertDescription>
            </Alert>
          </TabsContent>
          
          <TabsContent value="sql" className="space-y-4 pt-4">
            <Textarea
              placeholder="Enter your SQL query here..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="min-h-[150px] font-mono"
            />
            <p className="text-xs text-muted-foreground">
              Example: SELECT * FROM `project.dataset.patients` WHERE name LIKE 'John%' LIMIT 10
            </p>
          </TabsContent>
        </Tabs>
        
        <Button 
          onClick={handleRunQuery} 
          disabled={loading || (queryTab === "sql" && !query) || (queryTab === "builder" && !tableName)}
          className="w-full"
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Running Query...
            </>
          ) : (
            <>
              <Search className="mr-2 h-4 w-4" />
              Run Query
            </>
          )}
        </Button>
        
        {error && (
          <Alert variant="destructive">
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        
        {results && results.length > 0 && (
          <div className="border rounded-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted">
                  <tr>
                    {Object.keys(results[0]).map(key => (
                      <th key={key} className="px-4 py-2 text-left font-medium">{key}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {results.map((row, i) => (
                    <tr key={i} className="hover:bg-muted/40">
                      {Object.values(row).map((val, j) => (
                        <td key={j} className="px-4 py-2">{val as string}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        
        {results && results.length === 0 && (
          <div className="text-center p-4 border rounded-md bg-muted/20">
            No results found for your query.
          </div>
        )}
      </CardContent>
      <CardFooter className="flex justify-between">
        <div className="text-xs text-muted-foreground">
          {results ? `${results.length} rows returned` : "No results yet"}
        </div>
        <Button variant="link" size="sm" className="text-xs">
          Connect to Google Cloud <ExternalLink className="ml-1.5 h-3 w-3" />
        </Button>
      </CardFooter>
    </Card>
  );
}
