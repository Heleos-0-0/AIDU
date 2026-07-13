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
