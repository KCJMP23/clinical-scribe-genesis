
-- Create shared_jobs table
CREATE TABLE IF NOT EXISTS public.shared_jobs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    job_id UUID NOT NULL REFERENCES public.generation_jobs(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    shared_with_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    permissions TEXT NOT NULL CHECK (permissions IN ('view', 'edit', 'admin')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Add indexes for fast lookups
CREATE INDEX IF NOT EXISTS shared_jobs_job_id_idx ON public.shared_jobs (job_id);
CREATE INDEX IF NOT EXISTS shared_jobs_user_id_idx ON public.shared_jobs (user_id);
CREATE INDEX IF NOT EXISTS shared_jobs_shared_with_id_idx ON public.shared_jobs (shared_with_id);

-- Add Row Level Security
ALTER TABLE public.shared_jobs ENABLE ROW LEVEL SECURITY;

-- RLS policy: Users can view shared jobs they created or have access to
CREATE POLICY shared_jobs_select_policy ON public.shared_jobs 
    FOR SELECT 
    USING ((user_id = auth.uid()) OR (shared_with_id = auth.uid()));

-- RLS policy: Users can insert records for jobs they own
CREATE POLICY shared_jobs_insert_policy ON public.shared_jobs 
    FOR INSERT 
    WITH CHECK ((user_id = auth.uid()));

-- RLS policy: Only job owners can modify sharing
CREATE POLICY shared_jobs_update_policy ON public.shared_jobs 
    FOR UPDATE 
    USING ((user_id = auth.uid()));

-- RLS policy: Only job owners can delete sharing
CREATE POLICY shared_jobs_delete_policy ON public.shared_jobs 
    FOR DELETE 
    USING ((user_id = auth.uid()));

-- Add comment for documentation
COMMENT ON TABLE public.shared_jobs IS 'Stores job sharing permissions between users';
