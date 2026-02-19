-- Run this in the Supabase SQL Editor to update your database schema

-- 1. Add max_capacity column to events table
ALTER TABLE public.events 
ADD COLUMN max_capacity INTEGER NOT NULL DEFAULT 0;

-- Optional: Update existing events to have a default capacity (e.g., 50) if needed
-- UPDATE public.events SET max_capacity = 50 WHERE max_capacity = 0;

-- 2. Ensure registrations has unique constraint (should already be there, but just in case)
-- ALTER TABLE public.registrations ADD CONSTRAINT registrations_event_id_user_id_key UNIQUE (event_id, user_id);
