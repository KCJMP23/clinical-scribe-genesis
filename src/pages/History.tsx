
import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Eye, Download, RefreshCw } from "lucide-react";

const generationHistory = [
  {
    id: "gen-123",
    location: "Boston, MA",
    records: 50,
    date: "May 4, 2025, 10:35 AM",
    status: "Completed",
  },
  {
    id: "gen-456",
    location: "Chicago, IL",
    records: 25,
    date: "May 3, 2025, 3:22 PM",
    status: "Completed",
  },
  {
    id: "gen-789",
    location: "San Francisco, CA",
    records: 15,
    date: "May 2, 2025, 9:15 AM",
    status: "Completed",
  },
  {
    id: "gen-101",
    location: "New York, NY",
    records: 30,
    date: "May 1, 2025, 2:00 PM",
    status: "Completed",
  },
];

export default function History() {
  return (
    <Layout>
      <div className="page-container">
        <div className="page-header">
          <h1 className="page-title">Generation History</h1>
          <p className="page-description">
            View and manage your past data generation runs
          </p>
        </div>
        
        <Card className="frosted-panel">
          <CardHeader>
            <CardTitle>Past Generations</CardTitle>
            <CardDescription>
              Review and access previously generated patient data
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Location</TableHead>
                  <TableHead>Records</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {generationHistory.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.location}</TableCell>
                    <TableCell>{item.records}</TableCell>
                    <TableCell>{item.date}</TableCell>
                    <TableCell>{item.status}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end space-x-2">
                        <Button variant="ghost" size="icon">
                          <Eye className="h-4 w-4" />
                          <span className="sr-only">View</span>
                        </Button>
                        <Button variant="ghost" size="icon">
                          <Download className="h-4 w-4" />
                          <span className="sr-only">Download</span>
                        </Button>
                        <Button variant="ghost" size="icon">
                          <RefreshCw className="h-4 w-4" />
                          <span className="sr-only">Regenerate</span>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
