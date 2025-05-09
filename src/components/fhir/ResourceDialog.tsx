
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FileJson } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { renderResourceByType } from './renderers/ResourceRenderers';
import { useToast } from "@/hooks/use-toast";

interface ResourceDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  resourceDetails: any | null;
}

export function ResourceDialog({ 
  isOpen, 
  onOpenChange, 
  resourceDetails 
}: ResourceDialogProps) {
  const { toast } = useToast();
  
  const handleCopyJson = () => {
    if (resourceDetails) {
      navigator.clipboard.writeText(JSON.stringify(resourceDetails, null, 2));
      toast({
        title: "JSON copied",
        description: "The resource JSON has been copied to your clipboard"
      });
    }
  };

  if (!resourceDetails) {
    return null;
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>FHIR Resource: {resourceDetails?.resourceType}</DialogTitle>
          <DialogDescription>
            ID: {resourceDetails?.id}
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex-1 overflow-hidden">
          <Tabs defaultValue="rendered" className="w-full">
            <TabsList>
              <TabsTrigger value="rendered">Rendered</TabsTrigger>
              <TabsTrigger value="json">JSON</TabsTrigger>
            </TabsList>
            
            <TabsContent value="rendered" className="p-4">
              <ScrollArea className="h-[50vh]">
                {resourceDetails && renderResourceByType(resourceDetails)}
              </ScrollArea>
            </TabsContent>
            
            <TabsContent value="json" className="p-4">
              <ScrollArea className="h-[50vh]">
                <pre className="bg-slate-100 dark:bg-slate-800 p-4 rounded-md overflow-auto text-xs font-mono">
                  {resourceDetails && JSON.stringify(resourceDetails, null, 2)}
                </pre>
              </ScrollArea>
            </TabsContent>
          </Tabs>
        </div>
        
        <div className="flex justify-end mt-4">
          <Button variant="outline" onClick={handleCopyJson} className="mr-2">
            <FileJson className="h-4 w-4 mr-2" />
            Copy JSON
          </Button>
          <Button variant="default" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
