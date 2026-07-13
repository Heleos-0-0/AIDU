-- Add notification tracking for consultation acknowledgement emails
ALTER TABLE public.contact_consultations
  ADD COLUMN IF NOT EXISTS notification_sent_at TIMESTAMPTZ;
