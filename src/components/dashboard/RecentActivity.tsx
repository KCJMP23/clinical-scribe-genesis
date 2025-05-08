
import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRecentNotes } from "@/hooks/useRecentNotes";
import { format } from "date-fns";
import { useNavigate } from "react-router-dom";

export function RecentActivity() {
  const { recentNotes, loading } = useRecentNotes(3); // Get 3 most recent notes
  const navigate = useNavigate();

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'MMM d, yyyy');
    } catch (e) {
      return dateString;
    }
  };

  const handleViewNote = (patientId: string) => {
    navigate(`/patient/${patientId}`);
  };

  return (
    <Card className="h-full bg-background/60 backdrop-blur-sm border border-border">
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
        <CardDescription>
          Your latest note generation activities
        </CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex justify-center items-center h-32">
            <div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full"></div>
          </div>
        ) : recentNotes && recentNotes.length > 0 ? (
          <div className="space-y-4">
            {recentNotes.map((note) => (
              <div key={note.id} className="flex flex-col sm:flex-row sm:items-center gap-4 rounded-lg border p-4 bg-background/80 backdrop-blur-sm">
                <div className="rounded-lg bg-primary/10 p-2 shrink-0">
                  <FileText className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1 space-y-1">
                  <p className="font-medium">{note.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {note.type} for {note.patient_name || 'Unknown Patient'} • {formatDate(note.created_at)}
                  </p>
                </div>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="self-start sm:self-center"
                  onClick={() => handleViewNote(note.patient_id)}
                >
                  <ArrowRight className="h-5 w-5" />
                  <span className="sr-only">View details</span>
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-6 text-muted-foreground">
            <FileText className="mx-auto h-10 w-10 mb-2 opacity-50" />
            <p>No recent activity found.</p>
            <p className="text-sm">Generate notes to see activity here.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
