
-- Create the generation_templates table
CREATE TABLE IF NOT EXISTS public.generation_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  patientCount TEXT NOT NULL DEFAULT '1',
  location TEXT,
  gender TEXT,
  ageMin TEXT DEFAULT '18',
  ageMax TEXT DEFAULT '85',
  modules TEXT,
  customInstructions TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Add RLS policies
ALTER TABLE public.generation_templates ENABLE ROW LEVEL SECURITY;

-- Users can only view their own templates
CREATE POLICY generation_templates_select_policy
  ON public.generation_templates
  FOR SELECT
  USING (auth.uid() = user_id);

-- Users can only insert their own templates
CREATE POLICY generation_templates_insert_policy
  ON public.generation_templates
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can only update their own templates
CREATE POLICY generation_templates_update_policy
  ON public.generation_templates
  FOR UPDATE
  USING (auth.uid() = user_id);

-- Users can only delete their own templates
CREATE POLICY generation_templates_delete_policy
  ON public.generation_templates
  FOR DELETE
  USING (auth.uid() = user_id);

-- Add a trigger to update the updated_at column
CREATE OR REPLACE FUNCTION public.update_templates_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_generation_templates_updated_at
BEFORE UPDATE ON public.generation_templates
FOR EACH ROW
EXECUTE FUNCTION public.update_templates_updated_at();

-- Add an index to speed up user-based queries
CREATE INDEX IF NOT EXISTS generation_templates_user_id_idx ON public.generation_templates(user_id);
