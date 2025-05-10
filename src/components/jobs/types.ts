
export interface Job {
  id: string;
  title: string;
  description?: string;
  status: string;
  created_at: string;
  completed_at?: string;
  progress?: number;
  patient_count?: number;
  error_message?: string;
  configuration?: any;
}

export interface JobDetailsTabsProps {
  job: Job;
  patientIds: string[];
  patientCount: number;
}

export interface JobOverviewTabProps {
  job: Job;
  patientCount: number;
}
