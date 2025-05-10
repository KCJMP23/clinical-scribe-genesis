
import React from "react";
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, FilterX, Users } from "lucide-react";
import { AdvancedSearch } from "@/components/search/AdvancedSearch";
import { GenerationHistoryItem } from "./GenerationHistoryItem";
import { AdvancedFilter } from "@/types/collaboration";
import { GenerationJob } from "./types";

interface SharedJobsTabProps {
  filteredJobs: GenerationJob[];
  searchTerm: string;
  activeFilters: Record<string, any>;
  savedFilters: AdvancedFilter[];
  loading: boolean;
  activeFilterCount: number;
  onViewDetails: (jobId: string) => void;
  onClearSearch: () => void;
  onSearch: (filters: any) => void;
  onSaveFilter: (filter: Partial<AdvancedFilter>) => void;
}

export function SharedJobsTab({
  filteredJobs,
  searchTerm,
  activeFilters,
  savedFilters,
  loading,
  activeFilterCount,
  onViewDetails,
  onClearSearch,
  onSearch,
  onSaveFilter
}: SharedJobsTabProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-0">
          <div>
            <CardTitle>Shared Jobs</CardTitle>
            <CardDescription>Generation jobs that others have shared with you</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative w-full md:w-80">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by title or description..."
                className="pl-8"
                value={searchTerm}
                onChange={(e) => onSearch({ searchTerm: e.target.value })}
              />
              {searchTerm && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-1 top-1.5 h-6 w-6"
                  onClick={onClearSearch}
                >
                  <FilterX className="h-4 w-4" />
                </Button>
              )}
            </div>
            <AdvancedSearch 
              onSearch={onSearch}
              onSaveFilter={onSaveFilter}
              savedFilters={savedFilters}
              filterType="job"
            />
          </div>
        </div>
        
        {activeFilterCount > 0 && (
          <div className="flex items-center gap-2 mt-2">
            <span className="text-sm text-muted-foreground">Active filters:</span>
            {activeFilters.status?.map((status: string) => (
              <Badge key={status} variant="secondary">
                Status: {status.charAt(0).toUpperCase() + status.slice(1)}
              </Badge>
            ))}
            {activeFilters.dateRange?.some((d: string) => d) && (
              <Badge variant="secondary">
                Date filtered
              </Badge>
            )}
            <Button 
              variant="ghost" 
              size="sm" 
              className="h-6 px-2"
              onClick={onClearSearch}
            >
              <FilterX className="h-3 w-3 mr-1" />
              Clear all
            </Button>
          </div>
        )}
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {loading ? (
            <div className="text-center py-12">
              <div className="h-12 w-12 rounded-full border-4 border-primary border-t-transparent animate-spin mx-auto mb-4"></div>
              <p className="text-sm text-muted-foreground">Loading shared jobs...</p>
            </div>
          ) : filteredJobs.length === 0 ? (
            <div className="text-center py-12">
              <div className="rounded-full p-3 bg-muted inline-block mb-4">
                <Users className="h-6 w-6 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-medium">No shared jobs found</h3>
              <p className="text-muted-foreground mt-2 mb-4">
                {searchTerm || activeFilterCount > 0
                  ? "No shared jobs match your search criteria."
                  : "No one has shared any generation jobs with you yet."}
              </p>
              {searchTerm || activeFilterCount > 0 ? (
                <Button variant="outline" onClick={onClearSearch}>
                  Clear Search & Filters
                </Button>
              ) : null}
            </div>
          ) : (
            filteredJobs.map(job => (
              <GenerationHistoryItem 
                key={job.id} 
                job={job} 
                onViewDetails={onViewDetails}
                showOwner={true}
                isShared={true}
              />
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}
