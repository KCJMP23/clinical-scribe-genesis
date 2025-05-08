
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
  filter_data?: Record<string, any>;
  filter_type?: string;
}

// Types added for job comments table structure
export interface JobCommentTable {
  id: string;
  job_id: string;
  user_id: string;
  content: string;
  created_at: string;
  updated_at?: string;
}

// Types for shared jobs table structure
export interface SharedJobTable {
  id: string;
  job_id: string;
  user_id: string;
  shared_with_id: string;
  shared_at: string;
  permissions: 'view' | 'edit';
}

// FHIR related types
export interface FhirExportConfig {
  serverUrl: string;
  authType: 'none' | 'basic' | 'token' | 'oauth2';
  credentials?: {
    username?: string;
    password?: string;
    token?: string;
    clientId?: string;
    clientSecret?: string;
  };
  resources: string[];
}

export interface FhirResourceMapping {
  sourceType: string;
  targetResource: string;
  properties: {
    source: string;
    target: string;
    transform?: string;
  }[];
}
