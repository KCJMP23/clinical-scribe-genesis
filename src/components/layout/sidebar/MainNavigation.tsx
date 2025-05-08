
import { cn } from "@/lib/utils";
import { LayoutDashboard, FilePlus, Users, Clock, Settings, FileText, Database, Shield } from "lucide-react";
import { NavLink } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

interface MainNavigationProps extends React.HTMLAttributes<HTMLElement> {}

export function MainNavigation({ className, ...props }: MainNavigationProps) {
  const { user } = useAuth();

  return (
    <nav className={cn("grid gap-1", className)} {...props}>
      <NavLink
        to="/dashboard"
        className={({ isActive }) =>
          cn(
            "sidebar-nav-item text-white",
            isActive ? "active" : ""
          )
        }
      >
        <LayoutDashboard className="h-4 w-4" />
        <span>Dashboard</span>
      </NavLink>
      <NavLink
        to="/patients"
        className={({ isActive }) =>
          cn(
            "sidebar-nav-item text-white",
            isActive ? "active" : ""
          )
        }
      >
        <Users className="h-4 w-4" />
        <span>Patients</span>
      </NavLink>
      <NavLink
        to="/healthcare-api"
        className={({ isActive }) =>
          cn(
            "sidebar-nav-item text-white",
            isActive ? "active" : ""
          )
        }
      >
        <Shield className="h-4 w-4" />
        <span>Healthcare API</span>
      </NavLink>
      <NavLink
        to="/generate"
        className={({ isActive }) =>
          cn(
            "sidebar-nav-item text-white",
            isActive ? "active" : ""
          )
        }
      >
        <Database className="h-4 w-4" />
        <span>Generate Data</span>
      </NavLink>
      <NavLink
        to="/note-generation"
        className={({ isActive }) =>
          cn(
            "sidebar-nav-item text-white",
            isActive ? "active" : ""
          )
        }
      >
        <FileText className="h-4 w-4" />
        <span>Clinical Notes</span>
      </NavLink>
      <NavLink
        to="/new-patient"
        className={({ isActive }) =>
          cn(
            "sidebar-nav-item text-white",
            isActive ? "active" : ""
          )
        }
      >
        <FilePlus className="h-4 w-4" />
        <span>New Patient</span>
      </NavLink>
      <NavLink
        to="/history"
        className={({ isActive }) =>
          cn(
            "sidebar-nav-item text-white",
            isActive ? "active" : ""
          )
        }
      >
        <Clock className="h-4 w-4" />
        <span>History</span>
      </NavLink>
      {user && (
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            cn(
              "sidebar-nav-item text-white",
              isActive ? "active" : ""
            )
          }
        >
          <Settings className="h-4 w-4" />
          <span>Settings</span>
        </NavLink>
      )}
    </nav>
  );
}
