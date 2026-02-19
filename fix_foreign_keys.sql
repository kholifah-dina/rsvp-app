-- ==============================================================================
-- FIX: FOREIGN KEY CONSTRAINTS FOR CORRECT JOINS
-- ==============================================================================

-- 1. FIX EVENTS FOREIGN KEY
-- Ensure 'created_by' references 'profiles(id)'
ALTER TABLE public.events
DROP CONSTRAINT IF EXISTS events_created_by_fkey;

ALTER TABLE public.events
ADD CONSTRAINT events_created_by_fkey
FOREIGN KEY (created_by)
REFERENCES public.profiles(id)
ON DELETE CASCADE;

-- 2. FIX REGISTRATIONS FOREIGN KEY
-- Ensure 'user_id' references 'profiles(id)'
ALTER TABLE public.registrations
DROP CONSTRAINT IF EXISTS registrations_user_id_fkey;

ALTER TABLE public.registrations
ADD CONSTRAINT registrations_user_id_fkey
FOREIGN KEY (user_id)
REFERENCES public.profiles(id)
ON DELETE CASCADE;

-- 3. VERIFY DATA INTEGRITY (Optional check)
-- DO NOT RUN unless you suspect broken data
-- DELETE FROM public.events WHERE created_by NOT IN (SELECT id FROM public.profiles);
-- DELETE FROM public.registrations WHERE user_id NOT IN (SELECT id FROM public.profiles);
