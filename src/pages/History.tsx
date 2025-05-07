
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { ShareJobDialog } from "@/components/collaboration/ShareJobDialog";
import { useHistoryJobs } from "@/hooks/useHistoryJobs";
import { HistoryTabs } from "@/components/history/HistoryTabs";

const History = () => {
  const [shareJobDialogOpen, setShareJobDialogOpen] = useState<boolean>(false);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const {
    jobs,
    sharedJobs,
    filteredJobs,
    loading,
    loadingShared,
    activeTab,
    savedFilters,
    activeFilters,
    searchTerm,
    handleTabChange,
    handleSearch,
    handleClearSearch,
    handleSaveFilter
  } = useHistoryJobs(user);

  // Handler for opening share dialog
  const handleOpenShareDialog = (jobId: string) => {
    setSelectedJobId(jobId);
    setShareJobDialogOpen(true);
  };
  
  const handleViewDetails = (jobId: string) => {
    navigate(`/job/${jobId}`);
  };

  return (
    <Layout>
      <div className="container py-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-0">
          <div>
            <h1 className="text-2xl font-bold">Generation History</h1>
            <p className="text-muted-foreground">View and manage your previous generation jobs</p>
          </div>
          <Button onClick={() => navigate('/generate')}>
            <Plus className="mr-2 h-4 w-4" />
            New Generation
          </Button>
        </div>
        
        {/* Share job dialog */}
        {selectedJobId && (
          <ShareJobDialog
            jobId={selectedJobId}
            isOpen={shareJobDialogOpen}
            onClose={() => setShareJobDialogOpen(false)}
            currentUser={user}
          />
        )}

        {/* History tabs */}
        <HistoryTabs
          activeTab={activeTab}
          jobs={jobs}
          sharedJobs={sharedJobs}
          filteredJobs={filteredJobs}
          searchTerm={searchTerm}
          activeFilters={activeFilters}
          savedFilters={savedFilters}
          loading={loading}
          loadingShared={loadingShared}
          onTabChange={handleTabChange}
          onClearSearch={handleClearSearch}
          onViewDetails={handleViewDetails}
          onShareClick={handleOpenShareDialog}
          onSearch={handleSearch}
          onSaveFilter={handleSaveFilter}
          user={user}
        />
      </div>
    </Layout>
  );
};

export default History;
