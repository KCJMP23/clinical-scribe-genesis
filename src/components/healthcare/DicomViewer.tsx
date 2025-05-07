
import { useState } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Settings, Image, Upload } from "lucide-react";

export function DicomViewer() {
  const [selectedStudy, setSelectedStudy] = useState<string | null>(null);
  const [selectedSeries, setSelectedSeries] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  
  const handleSelectStudy = (studyId: string) => {
    setSelectedStudy(studyId);
    setSelectedSeries(null);
    setSelectedImage(null);
  };
  
  const handleSelectSeries = (seriesId: string) => {
    setSelectedSeries(seriesId);
    setSelectedImage(null);
  };
  
  const handleSelectImage = (imageId: string) => {
    setSelectedImage(imageId);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">DICOM Viewer</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Browse and view medical images in DICOM format
          </p>
        </div>
        
        <div className="flex gap-2">
          <Button variant="outline">
            <Upload className="mr-1.5 h-4 w-4" />
            Import DICOM
          </Button>
          <Button variant="outline">
            <Settings className="mr-1.5 h-4 w-4" />
            Settings
          </Button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Study Browser</CardTitle>
            <CardDescription>Select a study to view</CardDescription>
          </CardHeader>
          <CardContent className="px-2">
            <div className="space-y-2">
              <div 
                className={`flex justify-between items-center p-3 rounded-md cursor-pointer ${
                  selectedStudy === "study-1" ? "bg-blue-50 dark:bg-blue-900" : "hover:bg-slate-50 dark:hover:bg-slate-800"
                }`}
                onClick={() => handleSelectStudy("study-1")}
              >
                <div>
                  <div className="font-medium">Chest X-ray</div>
                  <div className="text-xs text-muted-foreground flex gap-2 mt-1">
                    <span>Patient: Smith, John</span>
                    <span>•</span>
                    <span>May 6, 2025</span>
                  </div>
                </div>
                <Badge variant="outline">3 series</Badge>
              </div>
              
              <div 
                className={`flex justify-between items-center p-3 rounded-md cursor-pointer ${
                  selectedStudy === "study-2" ? "bg-blue-50 dark:bg-blue-900" : "hover:bg-slate-50 dark:hover:bg-slate-800"
                }`}
                onClick={() => handleSelectStudy("study-2")}
              >
                <div>
                  <div className="font-medium">Brain MRI</div>
                  <div className="text-xs text-muted-foreground flex gap-2 mt-1">
                    <span>Patient: Doe, Jane</span>
                    <span>•</span>
                    <span>May 5, 2025</span>
                  </div>
                </div>
                <Badge variant="outline">2 series</Badge>
              </div>
              
              <div 
                className={`flex justify-between items-center p-3 rounded-md cursor-pointer ${
                  selectedStudy === "study-3" ? "bg-blue-50 dark:bg-blue-900" : "hover:bg-slate-50 dark:hover:bg-slate-800"
                }`}
                onClick={() => handleSelectStudy("study-3")}
              >
                <div>
                  <div className="font-medium">Abdominal CT</div>
                  <div className="text-xs text-muted-foreground flex gap-2 mt-1">
                    <span>Patient: Johnson, Bob</span>
                    <span>•</span>
                    <span>May 4, 2025</span>
                  </div>
                </div>
                <Badge variant="outline">4 series</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>DICOM Viewer</CardTitle>
            <CardDescription>
              {selectedStudy ? "View and interact with DICOM images" : "Select a study to view images"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {selectedStudy ? (
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="md:col-span-1 border rounded-md p-2 space-y-2">
                  <h3 className="font-medium text-sm mb-2">Series</h3>
                  
                  <div 
                    className={`p-2 rounded-md cursor-pointer ${
                      selectedSeries === "series-1" ? "bg-blue-50 dark:bg-blue-900" : "hover:bg-slate-50 dark:hover:bg-slate-800"
                    }`}
                    onClick={() => handleSelectSeries("series-1")}
                  >
                    <div className="text-sm font-medium">Frontal</div>
                    <div className="text-xs text-muted-foreground mt-1">12 images</div>
                  </div>
                  
                  <div 
                    className={`p-2 rounded-md cursor-pointer ${
                      selectedSeries === "series-2" ? "bg-blue-50 dark:bg-blue-900" : "hover:bg-slate-50 dark:hover:bg-slate-800"
                    }`}
                    onClick={() => handleSelectSeries("series-2")}
                  >
                    <div className="text-sm font-medium">Lateral</div>
                    <div className="text-xs text-muted-foreground mt-1">8 images</div>
                  </div>
                </div>
                
                <div className="md:col-span-3">
                  {selectedSeries ? (
                    <div className="border rounded-md p-4 h-80 flex flex-col items-center justify-center relative">
                      <div className="absolute top-0 left-0 right-0 p-2 flex justify-between">
                        <div className="text-xs text-muted-foreground">
                          Study: {selectedStudy === "study-1" ? "Chest X-ray" : selectedStudy === "study-2" ? "Brain MRI" : "Abdominal CT"}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Series: {selectedSeries === "series-1" ? "Frontal" : "Lateral"}
                        </div>
                      </div>
                      
                      <Image className="h-32 w-32 text-muted-foreground" />
                      <div className="text-sm text-muted-foreground mt-4">
                        DICOM image viewer would be displayed here
                      </div>
                      
                      <div className="absolute bottom-0 left-0 right-0 p-2 flex justify-center">
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm">Zoom</Button>
                          <Button variant="outline" size="sm">Pan</Button>
                          <Button variant="outline" size="sm">Window/Level</Button>
                          <Button variant="outline" size="sm">Measure</Button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="border rounded-md p-4 h-80 flex items-center justify-center">
                      <div className="text-center text-muted-foreground">
                        <Image className="h-16 w-16 mx-auto text-muted-foreground" />
                        <p className="mt-4">Select a series to view images</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="border rounded-md p-8 flex items-center justify-center">
                <div className="text-center text-muted-foreground">
                  <Image className="h-24 w-24 mx-auto text-muted-foreground" />
                  <p className="mt-4">Select a study from the list to view DICOM images</p>
                  <Button variant="outline" className="mt-4">
                    <Upload className="mr-1.5 h-4 w-4" />
                    Import DICOM Study
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
