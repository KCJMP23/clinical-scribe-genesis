
import { 
  SidebarFooter as UISidebarFooter,
} from "@/components/ui/sidebar";

export function SidebarFooterContent() {
  return (
    <UISidebarFooter>
      <div className="px-3 py-2">
        <div className="text-xs text-white/50">
          INTELLIC &copy; {new Date().getFullYear()}
        </div>
      </div>
    </UISidebarFooter>
  );
}
