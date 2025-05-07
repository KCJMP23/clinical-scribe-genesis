
import React from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users } from "lucide-react";
import { MyJobsTab } from "./MyJobsTab";
import { SharedJobsTab } from "./SharedJobsTab";
import { AdvancedFilter } from "@/types/collaboration";
import { GenerationJob } from "./GenerationHistoryItem";

interface HistoryTabsProps {
  activeTab: string;
  jobs: GenerationJob[];
  sharedJobs: GenerationJob[];
  filteredJobs: GenerationJob[];
  searchTerm: string;
  activeFilters: Record<string, any>;
  savedFilters: AdvancedFilter[];
  loading: boolean;
  loadingShared: boolean;
  onTabChange: (value: string) => void;
  onClearSearch: () => void;
  onViewDetails: (jobId: string) => void;
  onShareClick: (jobId: string) => void;
  onSearch: (filters: any) => void;
  onSaveFilter: (filter: Partial<AdvancedFilter>) => void;
  user: any;
}

export function HistoryTabs({
  activeTab,
  jobs,
  sharedJobs,
  filteredJobs,
  searchTerm,
  activeFilters,
  savedFilters,
  loading,
  loadingShared,
  onTabChange,
  onClearSearch,
  onViewDetails,
  onShareClick,
  onSearch,
  onSaveFilter,
  user
}: HistoryTabsProps) {
  return (
    <Tabs defaultValue="my-jobs" value={activeTab} onValueChange={onTabChange}>
      <TabsList>
        <TabsTrigger value="my-jobs">My Jobs</TabsTrigger>
        <TabsTrigger value="shared-jobs">
          <Users className="h-4 w-4 mr-1.5" />
          Shared With Me
        </TabsTrigger>
      </TabsList>

      <TabsContent value="my-jobs" className="space-y-4">
        <MyJobsTab
          filteredJobs={filteredJobs}
          searchTerm={searchTerm}
          activeFilters={activeFilters}
          savedFilters={savedFilters}
          loading={loading}
          onViewDetails={onViewDetails}
          onShareClick={onShareClick}
          onClearSearch={onClearSearch}
          onSearch={onSearch}
          onSaveFilter={onSaveFilter}
          activeFilterCount={Object.keys(activeFilters).length}
        />
      </TabsContent>

      <TabsContent value="shared-jobs" className="space-y-4">
        <SharedJobsTab
          filteredJobs={filteredJobs}
          searchTerm={searchTerm}
          activeFilters={activeFilters}
          savedFilters={savedFilters}
          loading={loadingShared}
          onViewDetails={onViewDetails}
          onClearSearch={onClearSearch}
          onSearch={onSearch}
          onSaveFilter={onSaveFilter}
          activeFilterCount={Object.keys(activeFilters).length}
        />
      </TabsContent>
    </Tabs>
  );
}
