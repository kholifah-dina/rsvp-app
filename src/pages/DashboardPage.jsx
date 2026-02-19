import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
    fetchOrganizerEvents,
    createEvent,
    updateEvent,
    deleteEvent,
} from '../hooks/useEvents';
import { fetchRegistrations } from '../hooks/useRegistrations';
import EventForm from '../components/EventForm';

export default function DashboardPage() {
    const { user, profile } = useAuth();
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [formLoading, setFormLoading] = useState(false);
    const [showForm, setShowForm] = useState(false);
    const [editingEvent, setEditingEvent] = useState(null);
    const [expandedEvent, setExpandedEvent] = useState(null);
    const [attendees, setAttendees] = useState({});
    const [error, setError] = useState('');

    useEffect(() => {
        if (user) loadEvents();
    }, [user]);

    const loadEvents = async () => {
        try {
            const data = await fetchOrganizerEvents(user.id);
            setEvents(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateEvent = async (formData) => {
        if (profile?.role !== 'organizer') {
            setError('Only organizers can create events.');
            return;
        }
        setFormLoading(true);
        setError('');

        const payload = { ...formData, created_by: user.id };

        try {
            await createEvent(payload);
            await loadEvents();
            setShowForm(false);
        } catch (err) {
            setError(err.message);
        } finally {
            setFormLoading(false);
        }
    };

    const handleUpdateEvent = async (formData) => {
        setFormLoading(true);
        setError('');
        try {
            await updateEvent(editingEvent.id, formData);
            await loadEvents();
            setEditingEvent(null);
        } catch (err) {
            setError(err.message);
        } finally {
            setFormLoading(false);
        }
    };

    const handleDeleteEvent = async (id) => {
        if (!window.confirm('Are you sure you want to delete this event?')) return;
        setError('');
        try {
            await deleteEvent(id);
            setEvents((prev) => prev.filter((e) => e.id !== id));
        } catch (err) {
            setError(err.message);
        }
    };

    const toggleAttendees = async (eventId) => {
        if (expandedEvent === eventId) {
            setExpandedEvent(null);
            return;
        }
        setExpandedEvent(eventId);
        if (!attendees[eventId]) {
            try {
                const data = await fetchRegistrations(eventId);
                setAttendees((prev) => ({ ...prev, [eventId]: data }));
            } catch (err) {
                console.error('Error loading attendees:', err.message);
            }
        }
    };

    const formatDate = (dateStr) =>
        new Date(dateStr).toLocaleDateString('en-US', {
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });

    if (loading) {
        return (
            <div className="loading-screen">
                <div className="spinner" />
                <p>Loading dashboard...</p>
            </div>
        );
    }

    return (
        <div className="dashboard-page">
            <div className="dashboard-header">
                <div>
                    <h1 className="dashboard-title">Organizer Dashboard</h1>
                    <p className="dashboard-subtitle">Manage your workshop events</p>
                </div>
                {profile?.role === 'organizer' && (
                    <button
                        className="btn btn-primary"
                        onClick={() => {
                            setShowForm(!showForm);
                            setEditingEvent(null);
                        }}
                    >
                        {showForm ? 'Cancel' : '+ Create Event'}
                    </button>
                )}
            </div>

            {/* Dashboard Stats */}
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-value">{events.length}</div>
                    <div className="stat-label">Total Events</div>
                </div>
                <div className="stat-card">
                    <div className="stat-value">
                        {events.reduce((acc, e) => acc + (e.registrations_count || 0), 0)}
                    </div>
                    <div className="stat-label">Total Registrations</div>
                </div>
                <div className="stat-card">
                    <div className="stat-value">
                        {events.filter((e) => new Date(e.event_date) > new Date()).length}
                    </div>
                    <div className="stat-label">Upcoming Events</div>
                </div>
            </div>

            {error && <div className="alert alert-error">{error}</div>}

            {/* Create / Edit Form */}
            {(showForm || editingEvent) && (
                <div className="dashboard-form-section">
                    <h2 className="form-section-title">
                        {editingEvent ? 'Edit Event' : 'Create New Event'}
                    </h2>
                    <EventForm
                        initialData={editingEvent}
                        onSubmit={editingEvent ? handleUpdateEvent : handleCreateEvent}
                        loading={formLoading}
                    />
                    {editingEvent && (
                        <button
                            className="btn btn-outline"
                            style={{ marginTop: '0.5rem' }}
                            onClick={() => setEditingEvent(null)}
                        >
                            Cancel Edit
                        </button>
                    )}
                </div>
            )}

            {/* Events List */}
            {events.length === 0 ? (
                <div className="empty-state">
                    <span className="empty-state__icon">📋</span>
                    <p>You haven't created any events yet.</p>
                    {profile?.role === 'organizer' && (
                        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
                            Create Your First Event
                        </button>
                    )}
                </div>
            ) : (
                <div className="dashboard-events">
                    {events.map((event) => (
                        <div key={event.id} className="dashboard-event-card">
                            <div className="dashboard-event-card__header">
                                <div className="dashboard-event-card__info">
                                    <h3 className="dashboard-event-card__title">{event.title}</h3>
                                    <div className="dashboard-event-card__meta">
                                        <span>📅 {formatDate(event.event_date)}</span>
                                        <span>📍 {event.location}</span>
                                        <span>👥 {event.registrations_count || 0} / {event.max_capacity || '∞'}</span>
                                    </div>
                                </div>
                                <div className="dashboard-event-card__actions">
                                    <button
                                        className="btn btn-sm btn-outline"
                                        onClick={() => toggleAttendees(event.id)}
                                    >
                                        👥 Attendees
                                    </button>
                                    <button
                                        className="btn btn-sm btn-outline"
                                        onClick={() => {
                                            setEditingEvent(event);
                                            setShowForm(false);
                                        }}
                                    >
                                        ✏️ Edit
                                    </button>
                                    <button
                                        className="btn btn-sm btn-danger"
                                        onClick={() => handleDeleteEvent(event.id)}
                                    >
                                        🗑️ Delete
                                    </button>
                                </div>
                            </div>

                            {/* Attendee List */}
                            {expandedEvent === event.id && (
                                <div className="dashboard-attendees">
                                    <h4>Registered Attendees ({attendees[event.id]?.length || 0})</h4>
                                    {attendees[event.id]?.length > 0 ? (
                                        <ul className="attendee-list">
                                            {attendees[event.id].map((reg) => (
                                                <li key={reg.id} className="attendee-list__item">
                                                    <span className="attendee-avatar">
                                                        {reg.profiles?.full_name?.charAt(0)?.toUpperCase() || '?'}
                                                    </span>
                                                    <span>{reg.profiles?.full_name || 'Unknown'}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <p className="text-muted">No attendees yet.</p>
                                    )}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
