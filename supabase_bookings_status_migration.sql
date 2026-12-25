-- Adds optional status tracking column to bookings table so admins can mark inquiries completed
-- and allow the same email/phone to re-register only after completion.
ALTER TABLE public.bookings
  ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'pending';

CREATE INDEX IF NOT EXISTS idx_bookings_status ON public.bookings (status);
