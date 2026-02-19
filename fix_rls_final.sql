-- ==============================================================================
-- FIX RLS: ENABLE EVENT CREATION FOR ORGANIZERS
-- ==============================================================================

-- 1. ENSURE PROFILES ARE READABLE (CRITICAL)
-- The event creation policy relies on reading the 'profiles' table to check the role.
-- If this policy is missing, the EXISTS(...) check will fail silently (return false).
DROP POLICY IF EXISTS "Public profiles" ON public.profiles;
CREATE POLICY "Public profiles"
ON public.profiles
FOR SELECT
USING (true);

-- 2. RESET EVENT INSERT POLICIES
-- Drop any potentially conflicting or broken policies
DROP POLICY IF EXISTS "Organizers can create events" ON public.events;
DROP POLICY IF EXISTS "Organizers can insert events" ON public.events;
DROP POLICY IF EXISTS "Allow owner insert" ON public.events;

-- 3. CREATE THE CORRECT INSERT POLICY
-- This policy allows insertion if:
-- a) The user is authenticated
-- b) The 'created_by' matches their Auth ID
-- c) They have the 'organizer' role in the profiles table
CREATE POLICY "Organizers can insert events"
ON public.events
FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = created_by
  AND EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'organizer'
  )
);

-- ==============================================================================
-- OPTIONAL DEBUGGING HELP
-- ==============================================================================

-- If the above still fails, it means either:
-- 1. Your 'profiles' row is missing.
-- 2. Your 'profiles' row has role = 'attendee' (or something else).
-- 3. You are somehow not sending the correct 'created_by' (checked in frontend code).

-- TO VERIFY YOUR DATA, RUN:
-- SELECT * FROM auth.users;
-- SELECT * FROM public.profiles;
