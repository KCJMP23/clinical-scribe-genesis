
import { Badge } from "@/components/ui/badge";

interface FilterBadgeProps {
  active: boolean;
  label: string;
  onClick: () => void;
}

export function FilterBadge({ active, label, onClick }: FilterBadgeProps) {
  return (
    <Badge 
      variant={active ? "default" : "outline"}
      className={`cursor-pointer ${active ? 'bg-brand-dark-purple hover:bg-brand-dark-purple/90' : 'hover:bg-brand-dark-purple/10'}`}
      onClick={onClick}
    >
      {label}
    </Badge>
  );
}
