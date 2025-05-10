
import { useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import {
  FileText,
  Users,
  Database,
  History,
  Settings,
  FileJson,
  CloudCog,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface MainNavigationProps extends React.HTMLAttributes<HTMLDivElement> {
  collapsed?: boolean;
}

export function MainNavigation({
  className,
  collapsed = false,
}: MainNavigationProps) {
  const location = useLocation();
  
  const isActive = (path: string) => {
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

  return (
    <div className={cn("flex flex-col gap-2 py-2", className)}>
      <Button
        variant={isActive("/dashboard") ? "default" : "ghost"}
        className={cn(
          "justify-start text-white hover:text-white hover:bg-white/10",
          collapsed && "justify-center"
        )}
        asChild
      >
        <a href="/dashboard">
          <FileText className="h-4 w-4 mr-2" />
          {!collapsed && <span>Dashboard</span>}
        </a>
      </Button>

      <Button
        variant={isActive("/patients") ? "default" : "ghost"}
        className={cn(
          "justify-start text-white hover:text-white hover:bg-white/10",
          collapsed && "justify-center"
        )}
        asChild
      >
        <a href="/patients">
          <Users className="h-4 w-4 mr-2" />
          {!collapsed && <span>Patients</span>}
        </a>
      </Button>

      <Button
        variant={isActive("/generate") ? "default" : "ghost"}
        className={cn(
          "justify-start text-white hover:text-white hover:bg-white/10",
          collapsed && "justify-center"
        )}
        asChild
      >
        <a href="/generate">
          <FileText className="h-4 w-4 mr-2" />
          {!collapsed && <span>Generate Notes</span>}
        </a>
      </Button>

      <Button
        variant={isActive("/history") ? "default" : "ghost"}
        className={cn(
          "justify-start text-white hover:text-white hover:bg-white/10",
          collapsed && "justify-center"
        )}
        asChild
      >
        <a href="/history">
          <History className="h-4 w-4 mr-2" />
          {!collapsed && <span>History</span>}
        </a>
      </Button>

      <Button
        variant={isActive("/fhir-browser") ? "default" : "ghost"}
        className={cn(
          "justify-start text-white hover:text-white hover:bg-white/10",
          collapsed && "justify-center"
        )}
        asChild
      >
        <a href="/fhir-browser">
          <FileJson className="h-4 w-4 mr-2" />
          {!collapsed && <span>FHIR Browser</span>}
        </a>
      </Button>

      <Button
        variant={isActive("/healthcare-api") ? "default" : "ghost"}
        className={cn(
          "justify-start text-white hover:text-white hover:bg-white/10",
          collapsed && "justify-center"
        )}
        asChild
      >
        <a href="/healthcare-api">
          <CloudCog className="h-4 w-4 mr-2" />
          {!collapsed && <span>Healthcare API</span>}
        </a>
      </Button>

      <Button
        variant={isActive("/database-seed") ? "default" : "ghost"}
        className={cn(
          "justify-start text-white hover:text-white hover:bg-white/10",
          collapsed && "justify-center"
        )}
        asChild
      >
        <a href="/database-seed">
          <Database className="h-4 w-4 mr-2" />
          {!collapsed && <span>Data Generation</span>}
        </a>
      </Button>

      <Button
        variant={isActive("/settings") ? "default" : "ghost"}
        className={cn(
          "justify-start text-white hover:text-white hover:bg-white/10",
          collapsed && "justify-center"
        )}
        asChild
      >
        <a href="/settings">
          <Settings className="h-4 w-4 mr-2" />
          {!collapsed && <span>Settings</span>}
        </a>
      </Button>
    </div>
  );
}
