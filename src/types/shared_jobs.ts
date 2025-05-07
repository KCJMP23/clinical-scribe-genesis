
import { User } from '@supabase/supabase-js';

export interface SharedJob {
  id: string;
  job_id: string;
  user_id: string;
  shared_with_id: string;
  permissions: 'view' | 'edit' | 'admin';
  created_at: string;
}

export interface SharedJobUser {
  id: string;
  email: string;
  permissions: 'view' | 'edit' | 'admin';
}

export interface ShareDialogProps {
  jobId: string;
  isOpen: boolean;
  onClose: () => void;
  currentUser?: User | null;
}
