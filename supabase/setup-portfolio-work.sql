-- Portfolio / Our Work — run in your Supabase SQL Editor
-- Requires staff_profiles table to already exist

CREATE TABLE IF NOT EXISTS public.portfolio_work (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  project_url TEXT,
  image_path TEXT NOT NULL,
  tag TEXT,
  highlight TEXT,
  sort_order INT NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.portfolio_work ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view published work" ON public.portfolio_work;
CREATE POLICY "Public can view published work"
  ON public.portfolio_work
  FOR SELECT
  TO anon, authenticated
  USING (is_published = true);

DROP POLICY IF EXISTS "Staff can manage portfolio work" ON public.portfolio_work;
CREATE POLICY "Staff can manage portfolio work"
  ON public.portfolio_work
  FOR ALL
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

CREATE INDEX IF NOT EXISTS portfolio_work_sort_idx
  ON public.portfolio_work (sort_order DESC, created_at DESC);

-- Storage bucket for project images
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'portfolio',
  'portfolio',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO UPDATE
  SET public = EXCLUDED.public,
      file_size_limit = EXCLUDED.file_size_limit,
      allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Public can view portfolio images" ON storage.objects;
CREATE POLICY "Public can view portfolio images"
  ON storage.objects
  FOR SELECT
  TO public
  USING (bucket_id = 'portfolio');

DROP POLICY IF EXISTS "Staff can upload portfolio images" ON storage.objects;
CREATE POLICY "Staff can upload portfolio images"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'portfolio'
    AND EXISTS (
      SELECT 1 FROM public.staff_profiles
      WHERE staff_profiles.id = auth.uid()
        AND staff_profiles.is_active = true
    )
  );

DROP POLICY IF EXISTS "Staff can update portfolio images" ON storage.objects;
CREATE POLICY "Staff can update portfolio images"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'portfolio'
    AND EXISTS (
      SELECT 1 FROM public.staff_profiles
      WHERE staff_profiles.id = auth.uid()
        AND staff_profiles.is_active = true
    )
  );

DROP POLICY IF EXISTS "Staff can delete portfolio images" ON storage.objects;
CREATE POLICY "Staff can delete portfolio images"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'portfolio'
    AND EXISTS (
      SELECT 1 FROM public.staff_profiles
      WHERE staff_profiles.id = auth.uid()
        AND staff_profiles.is_active = true
    )
  );
