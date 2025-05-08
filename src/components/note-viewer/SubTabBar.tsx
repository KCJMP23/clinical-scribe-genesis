
import { FileText, Pill, Stethoscope, AlertCircle, Image } from "lucide-react";
import { cn } from "@/lib/utils";

type SubTab = 'notes' | 'medications' | 'conditions' | 'labs' | 'imaging';

interface SubTabBarProps {
  activeSubTab: SubTab;
  onSelectSubTab: (tab: SubTab) => void;
}

export function SubTabBar({ activeSubTab, onSelectSubTab }: SubTabBarProps) {
  const tabs: { id: SubTab, label: string, icon: React.ReactNode }[] = [
    { id: 'notes', label: 'Notes', icon: <FileText className="h-4 w-4" /> },
    { id: 'medications', label: 'Meds', icon: <Pill className="h-4 w-4" /> },
    { id: 'conditions', label: 'Problems', icon: <Stethoscope className="h-4 w-4" /> },
    { id: 'labs', label: 'Labs', icon: <AlertCircle className="h-4 w-4" /> },
    { id: 'imaging', label: 'Imaging', icon: <Image className="h-4 w-4" /> }
  ];

  return (
    <div className="border-b">
      <div className="flex overflow-x-auto">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={cn(
              "flex items-center gap-1.5 px-3 py-2 text-sm font-medium transition-colors",
              activeSubTab === tab.id
                ? "border-b-2 border-primary text-primary"
                : "text-muted-foreground hover:text-foreground"
            )}
            onClick={() => onSelectSubTab(tab.id)}
          >
            {tab.icon}
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
