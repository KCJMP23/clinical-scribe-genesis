
import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "@/lib/utils";
import { Plus } from "lucide-react";

const fabVariants = cva(
  "fixed z-50 shadow-lg transition-all duration-200 flex items-center justify-center",
  {
    variants: {
      position: {
        "bottom-right": "bottom-6 right-6",
        "bottom-center": "bottom-6 left-1/2 transform -translate-x-1/2",
        "bottom-left": "bottom-6 left-6",
      },
      size: {
        sm: "h-12 w-12 rounded-full",
        md: "h-14 w-14 rounded-full",
        lg: "h-16 w-16 rounded-full",
        extended: "h-14 px-6 rounded-full",
      },
      color: {
        primary: "bg-primary text-primary-foreground hover:bg-primary/90",
        brand: "bg-brand-bright-blue text-white hover:bg-brand-sky-blue",
        accent: "bg-accent text-accent-foreground hover:bg-accent/90",
      },
    },
    defaultVariants: {
      position: "bottom-right",
      size: "md",
      color: "brand",
    },
  }
);

// Rename HTMLButtonElement 'color' attribute to avoid conflict
type FabPropsWithoutHTMLColor = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'color'>;

export interface FloatingActionButtonProps
  extends FabPropsWithoutHTMLColor,
    VariantProps<typeof fabVariants> {
  asChild?: boolean;
  icon?: React.ReactNode;
  label?: string;
}

const FloatingActionButton = React.forwardRef<HTMLButtonElement, FloatingActionButtonProps>(
  ({ className, position, size, color, asChild = false, icon, label, children, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    
    return (
      <Comp
        className={cn(
          fabVariants({ position, size, color }),
          "animate-fade-in hover:scale-105 active:scale-95",
          className
        )}
        ref={ref}
        {...props}
      >
        {children || (
          <>
            {icon || <Plus className="h-6 w-6" />}
            {size === "extended" && label && (
              <span className="ml-2 font-medium">{label}</span>
            )}
          </>
        )}
      </Comp>
    );
  }
);
FloatingActionButton.displayName = "FloatingActionButton";

export { FloatingActionButton, fabVariants };
