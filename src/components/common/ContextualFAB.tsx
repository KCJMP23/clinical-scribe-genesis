
import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { FloatingActionButton } from "@/components/ui/floating-action-button";
import { 
  Plus, 
  Users, 
  FileText, 
  Settings, 
  FileUp,
  Clipboard
} from "lucide-react";
import { 
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";

export function ContextualFAB() {
  const location = useLocation();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [actions, setActions] = useState<{icon: React.ReactNode, label: string, action: () => void}[]>([]);
  const [primaryAction, setPrimaryAction] = useState<{icon: React.ReactNode, label: string, action: () => void} | null>(null);

  useEffect(() => {
    // Set context-specific actions based on current route
    const pathname = location.pathname;

    if (pathname.includes("/patients")) {
      if (pathname.includes("/patients/")) {
        // Specific patient page
        setPrimaryAction({
          icon: <FileText />,
          label: "New Note",
          action: () => navigate(`${pathname}?action=new-note`)
        });
        setActions([
          {
            icon: <FileUp />,
            label: "Upload Documents",
            action: () => toast({ title: "Coming Soon", description: "Document upload will be available soon." })
          },
          {
            icon: <Clipboard />,
            label: "Generate Summary",
            action: () => navigate(`${pathname}?action=generate-summary`)
          }
        ]);
      } else {
        // Patient list page
        setPrimaryAction({
          icon: <Users />,
          label: "New Patient",
          action: () => navigate("/patients/new")
        });
        setActions([
          {
            icon: <Clipboard />,
            label: "Batch Operations",
            action: () => navigate("/patients?batch=true")
          }
        ]);
      }
    } else if (pathname.includes("/note-generation")) {
      setPrimaryAction({
        icon: <FileText />,
        label: "New Template",
        action: () => toast({ title: "Template", description: "Create a new template" })
      });
      setActions([
        {
          icon: <FileText />,
          label: "Batch Generate",
          action: () => navigate("/note-generation?batch=true")
        }
      ]);
    } else {
      // Default actions
      setPrimaryAction({
        icon: <Plus />,
        label: "New",
        action: () => {/* Default action */}
      });
      setActions([
        {
          icon: <Users />,
          label: "New Patient",
          action: () => navigate("/patients/new")
        },
        {
          icon: <FileText />,
          label: "New Note",
          action: () => navigate("/note-generation")
        },
        {
          icon: <Settings />,
          label: "Settings",
          action: () => navigate("/settings")
        }
      ]);
    }
  }, [location, navigate, toast]);

  if (!primaryAction) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <FloatingActionButton 
          icon={primaryAction.icon}
          label={primaryAction.label}
          size={actions.length > 0 ? "extended" : "md"}
          onClick={actions.length === 0 ? primaryAction.action : undefined}
        />
      </DropdownMenuTrigger>
      
      {actions.length > 0 && (
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuItem onClick={primaryAction.action}>
            <span className="mr-2">{primaryAction.icon}</span>
            <span>{primaryAction.label}</span>
          </DropdownMenuItem>
          
          <DropdownMenuSeparator />
          
          {actions.map((action, index) => (
            <DropdownMenuItem key={index} onClick={action.action}>
              <span className="mr-2">{action.icon}</span>
              <span>{action.label}</span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      )}
    </DropdownMenu>
  );
}
