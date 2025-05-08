
import {
  SidebarHeader as UISidebarHeader
} from "@/components/ui/sidebar";

export function SidebarHeaderContent() {
  return (
    <UISidebarHeader className="h-16">
      <div className="flex h-full items-center px-4">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-full bg-brand-dark-purple flex items-center justify-center">
            <span className="font-bold text-primary-foreground">IC</span>
          </div>
          <span className="font-semibold text-lg text-brand-dark-purple">INTELLIC</span>
        </div>
      </div>
    </UISidebarHeader>
  );
}
