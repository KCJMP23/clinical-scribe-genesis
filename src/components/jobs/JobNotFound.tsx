
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function JobNotFound() {
  return (
    <div className="page-container">
      <div className="flex items-center mb-6">
        <Button variant="ghost" size="sm" asChild className="mr-4">
          <Link to="/history"><ArrowLeft className="mr-1 h-4 w-4" /> Back to History</Link>
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Job Not Found</CardTitle>
          <CardDescription>
            The requested job could not be found or you don't have permission to view it.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild>
            <Link to="/history">Return to History</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
