-- ==============================================================================
-- FIX: RESTRICT ATTENDEE REGISTRATION & PUBLIC PROFILES
-- ==============================================================================

-- 1. REGISTRATIONS POLICIES
-- Drop existing policies to be safe
DROP POLICY IF EXISTS "Attendees can register" ON public.registrations;
DROP POLICY IF EXISTS "Users can register themselves" ON public.registrations;
DROP POLICY IF EXISTS "Users can view registrations" ON public.registrations;
DROP POLICY IF EXISTS "Registrations are viewable by everyone" ON public.registrations;

-- Policy: Users can view registrations (Required for counting attendees)
CREATE POLICY "Users can view registrations"
ON public.registrations
FOR SELECT
TO authenticated
USING (true);

-- Policy: Only Attendees can register
-- Checks that:
-- 1. The custom inserts their own ID
-- 2. Their profile role is 'attendee'
CREATE POLICY "Attendees can register"
ON public.registrations
FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = user_id
  AND EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'attendee'
  )
);

-- Policy: Users can delete their own registration
DROP POLICY IF EXISTS "Users can delete own registration" ON public.registrations;
CREATE POLICY "Users can delete own registration"
ON public.registrations
FOR DELETE
USING (auth.uid() = user_id);


-- 2. PROFILES POLICIES
-- Ensure everyone can view profiles (to see organizer names)
DROP POLICY IF EXISTS "Anyone can view profiles" ON public.profiles;
DROP POLICY IF EXISTS "Public profiles" ON public.profiles;

CREATE POLICY "Anyone can view profiles"
ON public.profiles
FOR SELECT
USING (true);
