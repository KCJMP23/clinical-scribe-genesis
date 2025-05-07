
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
            "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-all hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-slate-50",
            isActive ? "bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-50" : "text-slate-600 dark:text-slate-400"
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
            "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-all hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-slate-50",
            isActive ? "bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-50" : "text-slate-600 dark:text-slate-400"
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
            "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-all hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-slate-50",
            isActive ? "bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-50" : "text-slate-600 dark:text-slate-400"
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
            "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-all hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-slate-50",
            isActive ? "bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-50" : "text-slate-600 dark:text-slate-400"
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
            "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-all hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-slate-50",
            isActive ? "bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-50" : "text-slate-600 dark:text-slate-400"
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
            "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-all hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-slate-50",
            isActive ? "bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-50" : "text-slate-600 dark:text-slate-400"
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
            "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-all hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-slate-50",
            isActive ? "bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-50" : "text-slate-600 dark:text-slate-400"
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
              "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-all hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-slate-50",
              isActive ? "bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-50" : "text-slate-600 dark:text-slate-400"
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
