
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, Copy, Download, RefreshCw } from "lucide-react";
import { Link } from "react-router-dom";

export function QuickActions() {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
        <CardDescription>
          Common tasks and operations
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 grid-cols-1">
          <Button className="w-full justify-start" variant="outline" asChild>
            <Link to="/note-generation">
              <FileText className="mr-2 h-4 w-4" />
              New Generation
            </Link>
          </Button>
          <Button className="w-full justify-start" variant="outline">
            <Copy className="mr-2 h-4 w-4" />
            Clone Last Generation
          </Button>
          <Button className="w-full justify-start" variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Export Recent Data
          </Button>
          <Button className="w-full justify-start" variant="outline">
            <RefreshCw className="mr-2 h-4 w-4" />
            Regenerate Failed Notes
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
