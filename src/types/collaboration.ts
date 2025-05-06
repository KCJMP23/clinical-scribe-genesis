
export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: 'owner' | 'editor' | 'viewer';
  avatar_url?: string;
}

export interface SharedJob {
  id: string;
  job_id: string;
  user_id: string;
  shared_with_id: string;
  shared_at: string;
  permissions: 'view' | 'edit';
}

export interface JobComment {
  id: string;
  job_id: string;
  user_id: string;
  content: string;
  created_at: string;
  updated_at?: string;
  user?: {
    id: string;
    username?: string;
    full_name?: string;
    avatar_url?: string;
  };
}

export interface AdvancedFilter {
  id: string;
  name: string;
  patientFilter?: {
    gender?: string[];
    ageRange?: [number, number];
    conditions?: string[];
    mrn?: string;
  };
  noteFilter?: {
    types?: string[];
    dateRange?: [string, string];
    author?: string;
  };
  jobFilter?: {
    status?: string[];
    dateRange?: [string, string];
  };
}
