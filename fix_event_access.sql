-- ==============================================================================
-- FIX: ENSURE EVENT VISIBILITY & RESTRICT REGISTRATION
-- ==============================================================================

-- 1. EVENT VISIBILITY
-- Ensure everyone (organizers & attendees) can view events
DROP POLICY IF EXISTS "Public can view events" ON public.events;
DROP POLICY IF EXISTS "Authenticated users can view events" ON public.events;

CREATE POLICY "Authenticated users can view events"
ON public.events
FOR SELECT
TO authenticated
USING (true);


-- 2. REGISTRATION RESTRICTION
-- Only attendees can register. Organizers are strictly blocked.
DROP POLICY IF EXISTS "Attendees can register" ON public.registrations;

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
