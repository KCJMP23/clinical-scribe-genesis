
import React from "react";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

interface LoadingStateProps {
  text?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
  centered?: boolean;
  spinnerOnly?: boolean;
}

export function LoadingState({
  text = "Loading...",
  size = "md",
  className,
  centered = true,
  spinnerOnly = false,
}: LoadingStateProps) {
  const sizeMap = {
    sm: "h-4 w-4",
    md: "h-6 w-6",
    lg: "h-8 w-8",
  };

  return (
    <div
      className={cn(
        "flex items-center gap-2",
        centered && "justify-center",
        className
      )}
    >
      <Loader2 
        className={cn(
          sizeMap[size],
          "animate-spin text-brand-bright-blue"
        )} 
      />
      {!spinnerOnly && (
        <span className={cn(
          "text-muted-foreground font-medium",
          size === "sm" && "text-xs",
          size === "md" && "text-sm",
          size === "lg" && "text-base",
        )}>
          {text}
        </span>
      )}
    </div>
  );
}
