import { supabase } from '../lib/supabase';

// Helper to extract count from the response
const withCount = (data) => {
    if (!data) return [];
    return data.map(event => ({
        ...event,
        registrations_count: event.registrations?.[0]?.count || 0
    }));
};

// Fetch all upcoming events, ordered by date
export async function fetchEvents() {
    const { data, error } = await supabase
        .from('events')
        .select('*, registrations(count)')
        .order('event_date', { ascending: true });

    if (error) throw error;
    return withCount(data);
}

// Fetch a single event by ID
export async function fetchEventById(id) {
    const { data, error } = await supabase
        .from('events')
        .select(`
            id,
            title,
            description,
            event_date,
            location,
            max_capacity,
            created_by,
            profiles!events_created_by_fkey (
                full_name
            )
        `)
        .eq('id', id)
        .single();

    if (error) throw error;
    return data;
}

// Fetch events created by a specific organizer
export async function fetchOrganizerEvents(userId) {
    const { data, error } = await supabase
        .from('events')
        .select(`
            *,
            profiles!events_created_by_fkey (
                full_name
            ),
            registrations(count)
        `)
        .eq('created_by', userId)
        .order('event_date', { ascending: false });

    if (error) throw error;
    return withCount(data);
}

// Create a new event
export async function createEvent(eventData) {
    const { data, error } = await supabase
        .from('events')
        .insert(eventData)
        .select()
        .single();

    if (error) throw error;
    return data;
}

// Update an existing event
export async function updateEvent(id, eventData) {
    const { data, error } = await supabase
        .from('events')
        .update(eventData)
        .eq('id', id)
        .select()
        .single();

    if (error) throw error;
    return data;
}

// Delete an event
export async function deleteEvent(id) {
    const { error } = await supabase
        .from('events')
        .delete()
        .eq('id', id);

    if (error) throw error;
}
