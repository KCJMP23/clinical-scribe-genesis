
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { Image } from "lucide-react";

interface Imaging {
  id: string;
  patient_id: string;
  type: string;
  description: string;
  image_url: string | null;
  performed_date: string;
}

interface PatientImagingProps {
  imaging: Imaging[];
}

export function PatientImaging({ imaging }: PatientImagingProps) {
  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'MMM d, yyyy');
    } catch (e) {
      return dateString;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Imaging Studies</CardTitle>
      </CardHeader>
      <CardContent>
        {imaging.length > 0 ? (
          <div className="grid gap-4">
            {imaging.map((img) => (
              <div key={img.id} className="p-3 border rounded-md">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between">
                  <div>
                    <div className="font-medium">{img.type}</div>
                    <div className="text-xs text-muted-foreground">
                      {formatDate(img.performed_date)}
                    </div>
                  </div>
                  {img.image_url && (
                    <Button variant="outline" size="sm" className="mt-2 sm:mt-0">
                      View Image
                    </Button>
                  )}
                </div>
                <div className="mt-2 text-sm">{img.description}</div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-8 flex justify-center items-center flex-col">
            <Image className="h-12 w-12 text-muted-foreground mb-3" />
            <p className="text-muted-foreground text-center">
              No imaging studies found for this patient.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
