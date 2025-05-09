
import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

const actionButtonVariants = cva(
  "transition-all duration-200 shadow-sm hover:shadow",
  {
    variants: {
      color: {
        primary: "bg-primary text-primary-foreground hover:bg-primary/90",
        accent: "bg-accent text-accent-foreground hover:bg-accent/90",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        brand: "bg-brand-bright-blue text-white hover:bg-brand-sky-blue",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
      },
      size: {
        sm: "h-8 px-3 text-xs",
        md: "h-10 px-4 text-sm",
        lg: "h-12 px-6 text-base",
        icon: "h-10 w-10 p-2",
      },
      rounded: {
        full: "rounded-full",
        default: "rounded-md",
      },
    },
    defaultVariants: {
      color: "brand",
      size: "md",
      rounded: "default",
    },
  }
);

// Rename HTMLButtonElement 'color' attribute to avoid conflict
type ActionButtonPropsWithoutHTMLColor = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'color'>;

export interface ActionButtonProps
  extends ActionButtonPropsWithoutHTMLColor,
    VariantProps<typeof actionButtonVariants> {
  asChild?: boolean;
  isLoading?: boolean;
  loadingText?: string;
  icon?: React.ReactNode;
}

const ActionButton = React.forwardRef<HTMLButtonElement, ActionButtonProps>(
  ({ 
    className, 
    color, 
    size, 
    rounded,
    asChild = false,
    isLoading = false,
    loadingText,
    icon,
    children,
    ...props 
  }, ref) => {
    const Comp = asChild ? Slot : Button;
    return (
      <Comp
        className={cn(actionButtonVariants({ color, size, rounded, className }))}
        ref={ref}
        disabled={isLoading || props.disabled}
        {...props}
      >
        <span className="flex items-center justify-center gap-2">
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              {loadingText || children}
            </>
          ) : (
            <>
              {icon && <span className="mr-1">{icon}</span>}
              {children}
            </>
          )}
        </span>
      </Comp>
    );
  }
);
ActionButton.displayName = "ActionButton";

export { ActionButton, actionButtonVariants };
