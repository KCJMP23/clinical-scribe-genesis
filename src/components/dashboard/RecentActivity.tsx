
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function RecentActivity() {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
        <CardDescription>
          Your latest data generation activities
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 rounded-lg border p-4">
            <div className="rounded-lg bg-primary/10 p-2 shrink-0">
              <FileText className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1 space-y-1">
              <p className="font-medium">Boston, MA Generation</p>
              <p className="text-sm text-muted-foreground">
                50 patient records generated with SOAP notes, H&P, and imaging reports
              </p>
            </div>
            <Button variant="ghost" size="icon" className="self-start sm:self-center">
              <ArrowRight className="h-5 w-5" />
              <span className="sr-only">View details</span>
            </Button>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 rounded-lg border p-4">
            <div className="rounded-lg bg-primary/10 p-2 shrink-0">
              <FileText className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1 space-y-1">
              <p className="font-medium">Chicago, IL Generation</p>
              <p className="text-sm text-muted-foreground">
                25 patient records including labs, medications, and discharge summaries
              </p>
            </div>
            <Button variant="ghost" size="icon" className="self-start sm:self-center">
              <ArrowRight className="h-5 w-5" />
              <span className="sr-only">View details</span>
            </Button>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 rounded-lg border p-4">
            <div className="rounded-lg bg-primary/10 p-2 shrink-0">
              <FileText className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1 space-y-1">
              <p className="font-medium">Manual Note Generation</p>
              <p className="text-sm text-muted-foreground">
                Added 5 radiology reports to existing patient records
              </p>
            </div>
            <Button variant="ghost" size="icon" className="self-start sm:self-center">
              <ArrowRight className="h-5 w-5" />
              <span className="sr-only">View details</span>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
