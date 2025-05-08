
-- Create user preferences table for storing user settings
CREATE TABLE IF NOT EXISTS public.user_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  settings JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create index on user_id for faster lookups
CREATE INDEX IF NOT EXISTS idx_user_preferences_user_id ON public.user_preferences(user_id);

-- Add RLS policies
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;

-- Policy to allow users to select their own preferences
CREATE POLICY user_preferences_select_policy
  ON public.user_preferences
  FOR SELECT
  USING (auth.uid() = user_id);

-- Policy to allow users to insert their own preferences
CREATE POLICY user_preferences_insert_policy
  ON public.user_preferences
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Policy to allow users to update their own preferences
CREATE POLICY user_preferences_update_policy
  ON public.user_preferences
  FOR UPDATE
  USING (auth.uid() = user_id);

-- Policy to allow users to delete their own preferences
CREATE POLICY user_preferences_delete_policy
  ON public.user_preferences
  FOR DELETE
  USING (auth.uid() = user_id);

-- Add trigger to update updated_at field
CREATE OR REPLACE FUNCTION public.update_user_preferences_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_user_preferences_updated_at
BEFORE UPDATE ON public.user_preferences
FOR EACH ROW
EXECUTE FUNCTION public.update_user_preferences_updated_at();
