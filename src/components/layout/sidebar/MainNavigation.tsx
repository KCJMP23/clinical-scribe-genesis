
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
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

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
        <Link to="/dashboard">
          <FileText className="h-4 w-4 mr-2" />
          {!collapsed && <span>Dashboard</span>}
        </Link>
      </Button>

      <Button
        variant={isActive("/patients") ? "default" : "ghost"}
        className={cn(
          "justify-start text-white hover:text-white hover:bg-white/10",
          collapsed && "justify-center"
        )}
        asChild
      >
        <Link to="/patients">
          <Users className="h-4 w-4 mr-2" />
          {!collapsed && <span>Patients</span>}
        </Link>
      </Button>

      <Button
        variant={isActive("/generate") ? "default" : "ghost"}
        className={cn(
          "justify-start text-white hover:text-white hover:bg-white/10",
          collapsed && "justify-center"
        )}
        asChild
      >
        <Link to="/generate">
          <FileText className="h-4 w-4 mr-2" />
          {!collapsed && <span>Generate Notes</span>}
        </Link>
      </Button>

      <Button
        variant={isActive("/generator") ? "default" : "ghost"}
        className={cn(
          "justify-start text-white hover:text-white hover:bg-white/10",
          collapsed && "justify-center"
        )}
        asChild
      >
        <Link to="/generator">
          <FileText className="h-4 w-4 mr-2" />
          {!collapsed && <span>Note Generation</span>}
        </Link>
      </Button>

      <Button
        variant={isActive("/history") ? "default" : "ghost"}
        className={cn(
          "justify-start text-white hover:text-white hover:bg-white/10",
          collapsed && "justify-center"
        )}
        asChild
      >
        <Link to="/history">
          <History className="h-4 w-4 mr-2" />
          {!collapsed && <span>History</span>}
        </Link>
      </Button>

      <Button
        variant={isActive("/fhir-browser") ? "default" : "ghost"}
        className={cn(
          "justify-start text-white hover:text-white hover:bg-white/10",
          collapsed && "justify-center"
        )}
        asChild
      >
        <Link to="/fhir-browser">
          <FileJson className="h-4 w-4 mr-2" />
          {!collapsed && <span>FHIR Browser</span>}
        </Link>
      </Button>

      <Button
        variant={isActive("/healthcare-api") ? "default" : "ghost"}
        className={cn(
          "justify-start text-white hover:text-white hover:bg-white/10",
          collapsed && "justify-center"
        )}
        asChild
      >
        <Link to="/healthcare-api">
          <CloudCog className="h-4 w-4 mr-2" />
          {!collapsed && <span>Healthcare API</span>}
        </Link>
      </Button>

      <Button
        variant={isActive("/database-seed") ? "default" : "ghost"}
        className={cn(
          "justify-start text-white hover:text-white hover:bg-white/10",
          collapsed && "justify-center"
        )}
        asChild
      >
        <Link to="/database-seed">
          <Database className="h-4 w-4 mr-2" />
          {!collapsed && <span>Data Generation</span>}
        </Link>
      </Button>

      <Button
        variant={isActive("/settings") ? "default" : "ghost"}
        className={cn(
          "justify-start text-white hover:text-white hover:bg-white/10",
          collapsed && "justify-center"
        )}
        asChild
      >
        <Link to="/settings">
          <Settings className="h-4 w-4 mr-2" />
          {!collapsed && <span>Settings</span>}
        </Link>
      </Button>
    </div>
  );
}
