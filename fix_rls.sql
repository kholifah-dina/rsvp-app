-- FIX RLS ISSUES FOR EVENT CREATION

-- 1. DROP EXISTING POLICIES FOR EVENTS
DROP POLICY IF EXISTS "Organizers can create events" ON public.events;
DROP POLICY IF EXISTS "Organizers can insert events" ON public.events;

-- 2. CREATE A CORRECT INSERT POLICY
-- This policy allows a user to insert an event ONLY IF:
-- a) The 'created_by' field matches their own Auth ID.
-- b) They have an 'organizer' role in the profiles table.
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

-- 3. ENSURE PROFILES ARE READABLE
-- The above policy requires reading the 'profiles' table.
-- If this policy is missing, the insert will fail essentially because the subquery returns nothing.
DROP POLICY IF EXISTS "Public profiles" ON public.profiles;
CREATE POLICY "Public profiles"
ON public.profiles
FOR SELECT
USING (true);

-- 4. VERIFY USER ROLE (Optional - run this to check your user manually)
-- select * from auth.users where id = 'your-user-id-here';
-- select * from public.profiles where id = 'your-user-id-here';
