import { supabase } from '../lib/supabase';

// Fetch all registrations for an event (with attendee names)
export async function fetchRegistrations(eventId) {
    const { data, error } = await supabase
        .from('registrations')
        .select('*, profiles(id, full_name)')
        .eq('event_id', eventId)
        .order('created_at', { ascending: true });

    if (error) throw error;
    return data;
}

// Register (RSVP) for an event
export async function registerForEvent(eventId, userId) {
    const { data, error } = await supabase
        .from('registrations')
        .insert({ event_id: eventId, user_id: userId })
        .select()
        .single();

    if (error) throw error;
    return data;
}

// Cancel registration
export async function cancelRegistration(eventId, userId) {
    const { error } = await supabase
        .from('registrations')
        .delete()
        .eq('event_id', eventId)
        .eq('user_id', userId);

    if (error) throw error;
}

// Subscribe to realtime changes on registrations for a specific event
export function subscribeToRegistrations(eventId, callback) {
    const channel = supabase
        .channel(`registrations:event_id=eq.${eventId}`)
        .on(
            'postgres_changes',
            {
                event: '*',
                schema: 'public',
                table: 'registrations',
                filter: `event_id=eq.${eventId}`,
            },
            (payload) => {
                callback(payload);
            }
        )
        .subscribe();

    // Return unsubscribe function
    return () => {
        supabase.removeChannel(channel);
    };
}


// Fetch registrations for a specific user
export async function fetchUserRegistrations(userId) {
    const { data, error } = await supabase
        .from('registrations')
        .select('*, events(*)')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
}
