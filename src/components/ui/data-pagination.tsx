
import React, { useState } from "react";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { useIsMobile } from "@/hooks/use-mobile";

interface DataPaginationProps<T> {
  data: T[];
  itemsPerPage: number;
  renderItem: (item: T, index: number) => React.ReactNode;
  emptyState?: React.ReactNode;
  className?: string;
  itemClassName?: string;
}

export function DataPagination<T>({
  data,
  itemsPerPage,
  renderItem,
  emptyState,
  className,
  itemClassName,
}: DataPaginationProps<T>) {
  const [currentPage, setCurrentPage] = useState(1);
  const isMobile = useIsMobile();

  // Calculate pagination values
  const totalItems = data.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
  const currentItems = data.slice(startIndex, endIndex);

  // Handle page changes
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    // Scroll to top when changing pages
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Generate page numbers to show (with ellipsis for large page counts)
  const getPageNumbers = () => {
    const pageNumbers = [];
    const maxVisiblePages = isMobile ? 3 : 5;
    
    if (totalPages <= maxVisiblePages) {
      // Show all pages if there are few
      for (let i = 1; i <= totalPages; i++) {
        pageNumbers.push(i);
      }
    } else {
      // Show first page, last page, current page and pages around current
      const sidePagesToShow = Math.floor((maxVisiblePages - 3) / 2);
      
      // Always add first page
      pageNumbers.push(1);
      
      // Add ellipsis if needed
      if (currentPage - sidePagesToShow > 2) {
        pageNumbers.push("ellipsis-start");
      }
      
      // Add pages around current page
      const startPage = Math.max(2, currentPage - sidePagesToShow);
      const endPage = Math.min(totalPages - 1, currentPage + sidePagesToShow);
      
      for (let i = startPage; i <= endPage; i++) {
        pageNumbers.push(i);
      }
      
      // Add ellipsis if needed
      if (currentPage + sidePagesToShow < totalPages - 1) {
        pageNumbers.push("ellipsis-end");
      }
      
      // Always add last page if not already included
      if (totalPages > 1) {
        pageNumbers.push(totalPages);
      }
    }
    
    return pageNumbers;
  };

  // If there's no data, show empty state
  if (totalItems === 0) {
    return (
      <div className={className}>
        {emptyState || <div className="text-center py-8">No data available</div>}
      </div>
    );
  }

  return (
    <div className={className}>
      <div className={`grid gap-4 ${itemClassName || ""}`}>
        {currentItems.map((item, index) => renderItem(item, startIndex + index))}
      </div>
      
      {totalPages > 1 && (
        <Pagination className="mt-6">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious 
                onClick={() => currentPage > 1 && handlePageChange(currentPage - 1)} 
                className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
              />
            </PaginationItem>
            
            {getPageNumbers().map((page, index) => {
              if (page === "ellipsis-start" || page === "ellipsis-end") {
                return (
                  <PaginationItem key={`ellipsis-${index}`}>
                    <span className="flex h-9 w-9 items-center justify-center">...</span>
                  </PaginationItem>
                );
              }
              
              return (
                <PaginationItem key={page}>
                  <PaginationLink
                    isActive={currentPage === page}
                    onClick={() => handlePageChange(Number(page))}
                    className="cursor-pointer"
                  >
                    {page}
                  </PaginationLink>
                </PaginationItem>
              );
            })}
            
            <PaginationItem>
              <PaginationNext 
                onClick={() => currentPage < totalPages && handlePageChange(currentPage + 1)}
                className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"} 
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </div>
  );
}
