
import { 
  FileText, 
  Calendar, 
  ClipboardList, 
  Image, 
  Activity, 
  Flag, 
  Film, 
  Pill, 
  Stethoscope, 
  Scissors,
  User,
  Bell,
  UserPlus,
  Thermometer,
  Dna
} from "lucide-react";
import { cn } from "@/lib/utils";

// Expanded subtab types to match Epic-style chart review
export type SubTabType = 'notes' | 'encounters' | 'summary' | 'images' | 'labs' | 
                    'episodes' | 'media' | 'medications' | 'conditions' | 
                    'procedures' | 'snapshot' | 'allergies' | 'consultations' | 
                    'vitals' | 'genetics' | 'imaging'; // Added imaging to fix type error

interface SubTabBarProps {
  activeSubTab: SubTabType;
  onSelectSubTab: (tab: SubTabType) => void;
}

interface TabOption {
  id: SubTabType;
  label: string;
  icon: React.ReactNode;
}

export function SubTabBar({ activeSubTab, onSelectSubTab }: SubTabBarProps) {
  // Define all available tabs with their icons (Epic-style chart review tabs)
  const tabs: TabOption[] = [
    { id: 'notes', label: 'Notes', icon: <FileText className="h-4 w-4" /> },
    { id: 'encounters', label: 'Encounters', icon: <Calendar className="h-4 w-4" /> },
    { id: 'summary', label: 'Summary', icon: <ClipboardList className="h-4 w-4" /> },
    { id: 'images', label: 'Images', icon: <Image className="h-4 w-4" /> },
    { id: 'labs', label: 'Labs', icon: <Activity className="h-4 w-4" /> },
    { id: 'medications', label: 'Meds', icon: <Pill className="h-4 w-4" /> },
    { id: 'conditions', label: 'Problems', icon: <Stethoscope className="h-4 w-4" /> },
    { id: 'allergies', label: 'Allergies', icon: <Bell className="h-4 w-4" /> },
    { id: 'episodes', label: 'Episodes', icon: <Flag className="h-4 w-4" /> },
    { id: 'procedures', label: 'Procedures', icon: <Scissors className="h-4 w-4" /> },
    { id: 'consultations', label: 'Consults', icon: <UserPlus className="h-4 w-4" /> },
    { id: 'vitals', label: 'Vitals', icon: <Thermometer className="h-4 w-4" /> },
    { id: 'media', label: 'Media', icon: <Film className="h-4 w-4" /> },
    { id: 'genetics', label: 'Genetics', icon: <Dna className="h-4 w-4" /> },
    { id: 'snapshot', label: 'Snapshot', icon: <User className="h-4 w-4" /> },
    { id: 'imaging', label: 'Imaging', icon: <Image className="h-4 w-4" /> }, // Add imaging tab explicitly
  ];

  return (
    <div className="flex items-center border-b overflow-x-auto hide-scrollbar bg-background/80 backdrop-blur-sm">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          className={cn(
            "flex items-center gap-1.5 px-3 py-2 text-sm font-medium border-b-2 transition-all",
            activeSubTab === tab.id
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground hover:bg-background/60"
          )}
          onClick={() => onSelectSubTab(tab.id)}
        >
          {tab.icon}
          <span className="hidden sm:inline">{tab.label}</span>
        </button>
      ))}
    </div>
  );
}
