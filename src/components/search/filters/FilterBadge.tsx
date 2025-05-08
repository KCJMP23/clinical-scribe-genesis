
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
      className="cursor-pointer"
      onClick={onClick}
    >
      {label}
    </Badge>
  );
}
