
import { 
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { FileText, Plus, Terminal } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { CliDialog } from "./CliDialog";

export function HeaderQuickActions() {
  const navigate = useNavigate();
  
  return (
    <div className="flex items-center gap-2">
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button 
              variant="ghost"
              size="icon"
              className="h-9 w-9"
              onClick={() => navigate('/generator')}
            >
              <FileText className="h-5 w-5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom">
            <p>Generate Notes</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
      
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button 
              variant="ghost"
              size="icon"
              className="h-9 w-9"
              onClick={() => navigate('/patients/new')}
            >
              <Plus className="h-5 w-5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom">
            <p>Add Patient</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
      
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <div>
              <CliDialog />
            </div>
          </TooltipTrigger>
          <TooltipContent side="bottom">
            <p>Healthcare API CLI</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  );
}
