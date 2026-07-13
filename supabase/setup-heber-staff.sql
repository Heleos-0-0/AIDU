-- ============================================================
-- RUN THIS IN YOUR Supabase project's SQL Editor
-- ============================================================
--
-- Use the SAME Supabase project as in your website .env file:
--   VITE_SUPABASE_URL=https://YOUR-PROJECT-REF.supabase.co
--
-- Steps:
-- 1. Supabase Dashboard → open YOUR project (not a different one)
-- 2. SQL Editor → New query
-- 3. Paste ALL of this file and click RUN
-- 4. Verify query at bottom returns 1 row
-- 5. Restart npm run dev if it was already running
-- 6. Sign in again on the website
-- ============================================================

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

DELETE FROM public.staff_profiles
WHERE email = 'levanoheber310@gmail.com'
   OR id NOT IN (SELECT id FROM auth.users);

INSERT INTO public.staff_profiles (id, email, display_name)
SELECT id, email, 'Heber'
FROM auth.users
WHERE email = 'levanoheber310@gmail.com'
ON CONFLICT (id) DO UPDATE
  SET email = EXCLUDED.email,
      display_name = EXCLUDED.display_name,
      is_active = true;

SELECT
  sp.id,
  sp.email,
  sp.display_name,
  sp.is_active
FROM public.staff_profiles sp
WHERE sp.email = 'levanoheber310@gmail.com';
