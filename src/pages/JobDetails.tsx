import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Layout } from "@/components/layout/Layout";
import { useToast } from "@/hooks/use-toast";

const JobDetails = () => {
  const { jobId } = useParams<{ jobId: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  // Update status types to be consistent with GenerationJob type
  const [job, setJob] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [patientData, setPatientData] = useState<any[]>([]);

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

      if (error) {
        throw error;
      }

      setJob(data);

      // Convert "running" status to "in_progress" if needed
      if (data.status === "running") {
        data.status = "in_progress";
      }

      // Fetch generated patients if job is completed
      if (data.status === "completed" && data.configuration?.patient_ids) {
        await fetchPatientData(data.configuration.patient_ids);
      }
    } catch (error: any) {
      console.error("Error fetching job details:", error);
      toast({
        variant: "destructive",
        title: "Error fetching job details",
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchPatientData = async (patientIds: string[]) => {
    try {
      const { data, error } = await supabase
        .from("patients")
        .select("*")
        .in("id", patientIds);

      if (error) {
        throw error;
      }

      setPatientData(data || []);
    } catch (error: any) {
      console.error("Error fetching patient data:", error);
      toast({
        variant: "destructive",
        title: "Error fetching patient data",
        description: error.message,
      });
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + " " + date.toLocaleTimeString();
  };

  const getStatusBadgeClass = () => {
    if (!job) return "";
    
    switch (job.status) {
      case "completed":
        return "bg-green-100 text-green-800";
      case "in_progress":
        return "bg-blue-100 text-blue-800";
      case "queued":
        return "bg-yellow-100 text-yellow-800";
      case "failed":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusText = () => {
    if (!job) return "";
    
    switch (job.status) {
      case "in_progress":
        return "In Progress";
      default:
        return job.status.charAt(0).toUpperCase() + job.status.slice(1);
    }
  };

  const handleViewPatient = (patientId: string) => {
    navigate(`/patients/${patientId}`);
  };

  if (loading) {
    return (
      <Layout>
        <div className="container py-8">
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        </div>
      </Layout>
    );
  }

  if (!job) {
    return (
      <Layout>
        <div className="container py-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold">Job not found</h2>
            <p className="mt-2 text-muted-foreground">
              The job you're looking for doesn't exist or you don't have permission to view it.
            </p>
            <button
              className="mt-4 px-4 py-2 bg-primary text-white rounded hover:bg-primary/90"
              onClick={() => navigate("/history")}
            >
              Back to History
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container py-8">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-3xl font-bold">{job.title}</h1>
            <p className="text-muted-foreground mt-1">{job.description || "No description provided"}</p>
          </div>
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusBadgeClass()}`}>
            {getStatusText()}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">Job Details</h2>
            <div className="space-y-3">
              <div>
                <span className="text-sm text-muted-foreground">Created:</span>
                <p>{formatDate(job.created_at)}</p>
              </div>
              {job.completed_at && (
                <div>
                  <span className="text-sm text-muted-foreground">Completed:</span>
                  <p>{formatDate(job.completed_at)}</p>
                </div>
              )}
              <div>
                <span className="text-sm text-muted-foreground">Status:</span>
                <p>{getStatusText()}</p>
              </div>
              {job.status === "in_progress" && (
                <div>
                  <span className="text-sm text-muted-foreground">Progress:</span>
                  <div className="w-full bg-gray-200 rounded-full h-2.5 mt-1">
                    <div
                      className="bg-primary h-2.5 rounded-full"
                      style={{ width: `${job.progress || 0}%` }}
                    ></div>
                  </div>
                  <p className="text-sm mt-1">{job.progress || 0}% complete</p>
                </div>
              )}
              {job.status === "failed" && job.error_message && (
                <div>
                  <span className="text-sm text-red-500">Error:</span>
                  <p className="text-red-500">{job.error_message}</p>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow md:col-span-2">
            <h2 className="text-xl font-semibold mb-4">Configuration</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <span className="text-sm text-muted-foreground">Patient Count:</span>
                <p>{job.configuration?.patient_count || "N/A"}</p>
              </div>
              <div>
                <span className="text-sm text-muted-foreground">Data Richness:</span>
                <p>{job.configuration?.data_richness || "N/A"}</p>
              </div>
              <div>
                <span className="text-sm text-muted-foreground">Age Range:</span>
                <p>
                  {job.configuration?.age_range
                    ? `${job.configuration.age_range[0]} - ${job.configuration.age_range[1]} years`
                    : "N/A"}
                </p>
              </div>
              <div>
                <span className="text-sm text-muted-foreground">Gender Distribution:</span>
                <p>
                  {job.configuration?.gender_distribution
                    ? Object.entries(job.configuration.gender_distribution)
                        .map(([key, value]) => `${key}: ${value}%`)
                        .join(", ")
                    : "N/A"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {job.status === "completed" && patientData.length > 0 && (
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">Generated Patients</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      MRN
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Gender
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date of Birth
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {patientData.map((patient) => (
                    <tr key={patient.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        {patient.first_name} {patient.last_name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">{patient.mrn}</td>
                      <td className="px-6 py-4 whitespace-nowrap">{patient.gender}</td>
                      <td className="px-6 py-4 whitespace-nowrap">{patient.date_of_birth}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button
                          className="text-primary hover:text-primary/80"
                          onClick={() => handleViewPatient(patient.id)}
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="mt-8">
          <button
            className="px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300"
            onClick={() => navigate("/history")}
          >
            Back to History
          </button>
        </div>
      </div>
    </Layout>
  );
};

export default JobDetails;
