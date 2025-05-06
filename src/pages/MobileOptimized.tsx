
import React from "react";
import { useIsMobile } from "@/hooks/use-mobile";

interface MobileOptimizedProps {
  children: React.ReactNode;
  className?: string;
  mobileClassName?: string;
  desktopClassName?: string;
}

/**
 * Utility component that renders different layouts for mobile and desktop
 */
export function MobileOptimized({ 
  children, 
  className = "", 
  mobileClassName = "", 
  desktopClassName = "" 
}: MobileOptimizedProps) {
  const isMobile = useIsMobile();

  return (
    <div className={`${className} ${isMobile ? mobileClassName : desktopClassName}`}>
      {children}
    </div>
  );
}

export default MobileOptimized;
