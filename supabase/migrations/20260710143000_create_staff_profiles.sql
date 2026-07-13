-- Run this in Supabase Dashboard → SQL Editor
-- Staff accounts are created in Supabase only (not on the public website)

CREATE TABLE IF NOT EXISTS public.staff_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  display_name TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.staff_profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Staff can read own profile" ON public.staff_profiles;
CREATE POLICY "Staff can read own profile"
  ON public.staff_profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id AND is_active = true);

CREATE OR REPLACE FUNCTION public.handle_staff_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS staff_profiles_updated_at ON public.staff_profiles;
CREATE TRIGGER staff_profiles_updated_at
  BEFORE UPDATE ON public.staff_profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_staff_updated_at();

-- Remove public self-signup if it was added earlier
DROP FUNCTION IF EXISTS public.complete_staff_signup(text, text);

-- To add a staff member:
-- 1. Supabase Dashboard → Authentication → Users → Add user
-- 2. Run (replace the email and name):
--
-- INSERT INTO public.staff_profiles (id, email, display_name)
-- SELECT id, email, 'Staff Name'
-- FROM auth.users
-- WHERE email = 'staff@aiduwebsite.org'
-- ON CONFLICT (id) DO UPDATE
--   SET email = EXCLUDED.email,
--       display_name = EXCLUDED.display_name,
--       is_active = true;
