
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";

interface SearchBarProps {
  onOpenSearchDialog: () => void;
}

export function SearchBar({ onOpenSearchDialog }: SearchBarProps) {
  const isMobile = useIsMobile();
  
  return (
    <Button 
      variant="outline" 
      className="w-full justify-between text-muted-foreground text-sm px-3 h-9"
      onClick={onOpenSearchDialog}
    >
      <div className="flex items-center gap-2">
        <Search size={16} />
        <span className={isMobile ? "hidden" : ""}>Search patients, notes, and records...</span>
        <span className={!isMobile ? "hidden" : ""}>Search...</span>
      </div>
      <kbd className="hidden sm:inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
        <span className="text-xs">⌘</span>K
      </kbd>
    </Button>
  );
}
