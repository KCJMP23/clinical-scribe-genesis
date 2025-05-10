
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Layout } from "@/components/layout/Layout";
import { ShareJobDialog } from "@/components/collaboration/ShareJobDialog";
import { useAuth } from "@/contexts/AuthContext";
import { JobDetailsHeader } from "@/components/jobs/JobDetailsHeader";
import { JobProgressCard } from "@/components/jobs/JobProgressCard";
import { JobDetailsTabs } from "@/components/jobs/JobDetailsTabs";
import { JobDetailsLoading } from "@/components/jobs/JobDetailsLoading";
import { JobNotFound } from "@/components/jobs/JobNotFound";
import { Job } from "@/components/jobs/types";

const JobDetails = () => {
  const { jobId } = useParams<{ jobId: string }>();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    if (jobId) {
      fetchJobDetails();
    }
  }, [jobId]);

  const fetchJobDetails = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("generation_jobs")
        .select("*")
        .eq("id", jobId)
        .single();

      if (error) throw error;
      setJob(data);
    } catch (error) {
      console.error("Error fetching job details:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <JobDetailsLoading />
      </Layout>
    );
  }

  if (!job) {
    return (
      <Layout>
        <JobNotFound />
      </Layout>
    );
  }

  // Get patient IDs from job configuration
  const patientIds = job.configuration && 
    typeof job.configuration === 'object' && 
    job.configuration !== null ? 
    // @ts-ignore - this is a known field in the configuration
    job.configuration.patient_ids || [] : 
    [];

  const patientCount = patientIds.length;

  return (
    <Layout>
      <div className="page-container">
        <JobDetailsHeader 
          job={job} 
          onShareClick={() => setShareDialogOpen(true)}
        />

        <JobProgressCard job={job} />
        
        <JobDetailsTabs 
          job={job} 
          patientIds={patientIds} 
          patientCount={patientCount}
        />
      </div>
      
      {/* Share dialog */}
      <ShareJobDialog
        jobId={job.id}
        isOpen={shareDialogOpen}
        onClose={() => setShareDialogOpen(false)}
        currentUser={user}
      />
    </Layout>
  );
};

export default JobDetails;
