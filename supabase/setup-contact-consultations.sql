-- Run in the SAME Supabase project as your website .env file
-- Dashboard → SQL Editor → paste all → RUN

CREATE TABLE IF NOT EXISTS public.contact_consultations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  company TEXT,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'read', 'archived')),
  notification_sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.contact_consultations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can submit consultations" ON public.contact_consultations;
CREATE POLICY "Public can submit consultations"
  ON public.contact_consultations
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Staff can read consultations" ON public.contact_consultations;
CREATE POLICY "Staff can read consultations"
  ON public.contact_consultations
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.staff_profiles
      WHERE staff_profiles.id = auth.uid()
        AND staff_profiles.is_active = true
    )
  );

DROP POLICY IF EXISTS "Staff can update consultations" ON public.contact_consultations;
CREATE POLICY "Staff can update consultations"
  ON public.contact_consultations
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.staff_profiles
      WHERE staff_profiles.id = auth.uid()
        AND staff_profiles.is_active = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.staff_profiles
      WHERE staff_profiles.id = auth.uid()
        AND staff_profiles.is_active = true
    )
  );

DROP POLICY IF EXISTS "Staff can delete consultations" ON public.contact_consultations;
CREATE POLICY "Staff can delete consultations"
  ON public.contact_consultations
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.staff_profiles
      WHERE staff_profiles.id = auth.uid()
        AND staff_profiles.is_active = true
    )
  );

CREATE INDEX IF NOT EXISTS contact_consultations_created_at_idx
  ON public.contact_consultations (created_at DESC);

-- If table already exists, add the notification column:
ALTER TABLE public.contact_consultations
  ADD COLUMN IF NOT EXISTS notification_sent_at TIMESTAMPTZ;
