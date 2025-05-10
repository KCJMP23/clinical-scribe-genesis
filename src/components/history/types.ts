
export interface GenerationJob {
  id: string;
  title: string;
  description?: string;
  status: "queued" | "in_progress" | "completed" | "failed";
  progress: number;
  created_at: string;
  completed_at?: string;
  patient_count?: number;
  error_message?: string;
  configuration?: any;
  user_id: string;
  profiles?: {
    id: string;
    username?: string;
    full_name?: string;
    avatar_url?: string;
  };
  shared_permissions?: "view" | "edit";
}

export interface GenerationHistoryItemProps {
  job: GenerationJob;
  onViewDetails: (id: string) => void;
  showShareButton?: boolean;
  showOwner?: boolean;
  isShared?: boolean;
  onShareClick?: (id: string) => void;
}
