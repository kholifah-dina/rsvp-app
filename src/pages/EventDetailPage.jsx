import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchEventById } from '../hooks/useEvents';
import {
    fetchRegistrations,
    registerForEvent,
    cancelRegistration,
    subscribeToRegistrations,
} from '../hooks/useRegistrations';
import { useAuth } from '../context/AuthContext';

export default function EventDetailPage() {
    const { id } = useParams();
    const { user, profile } = useAuth();

    const [event, setEvent] = useState(null);
    const [registrations, setRegistrations] = useState([]);
    const [isRegistered, setIsRegistered] = useState(false);
    const [loading, setLoading] = useState(true);
    const [rsvpLoading, setRsvpLoading] = useState(false);
    const [error, setError] = useState('');
    const [showSuccessModal, setShowSuccessModal] = useState(false);

    // Load event and registrations
    useEffect(() => {
        const loadData = async () => {
            try {
                const [eventData, regsData] = await Promise.all([
                    fetchEventById(id),
                    fetchRegistrations(id),
                ]);
                setEvent(eventData);
                setRegistrations(regsData);

                if (user) {
                    setIsRegistered(regsData.some((r) => r.user_id === user.id));
                }
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, [id, user]);

    // Realtime subscription for registrations
    useEffect(() => {
        const unsubscribe = subscribeToRegistrations(id, async () => {
            // Re-fetch registrations on any change
            try {
                const regsData = await fetchRegistrations(id);
                setRegistrations(regsData);
                if (user) {
                    setIsRegistered(regsData.some((r) => r.user_id === user.id));
                }
            } catch (err) {
                console.error('Realtime update error:', err.message);
            }
        });

        return () => unsubscribe();
    }, [id, user]);

    const handleRSVP = async () => {
        if (!user) return;
        setRsvpLoading(true);
        setError('');
        try {
            await registerForEvent(id, user.id);
            // Realtime will handle the update, but also set optimistically
            setIsRegistered(true);
            setShowSuccessModal(true);
        } catch (err) {
            setError(err.message);
        } finally {
            setRsvpLoading(false);
        }
    };

    const handleCancelRSVP = async () => {
        if (!user) return;
        setRsvpLoading(true);
        setError('');
        try {
            await cancelRegistration(id, user.id);
            setIsRegistered(false);
        } catch (err) {
            setError(err.message);
        } finally {
            setRsvpLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="loading-screen">
                <div className="spinner" />
                <p>Loading event...</p>
            </div>
        );
    }

    if (!event) {
        return (
            <div className="error-page">
                <h2>Event not found</h2>
                <Link to="/" className="btn btn-primary">Back to Events</Link>
            </div>
        );
    }

    const eventDate = new Date(event.event_date);
    const isPast = eventDate < new Date();

    return (
        <div className="event-detail-page">
            <Link to="/" className="back-link">← Back to Events</Link>

            <div className="event-detail">
                <div className="event-detail__main">
                    <div className="event-detail__badge-row">
                        <span className={`badge ${isPast ? 'badge--past' : (registrations.length >= (event.max_capacity || 0)) ? 'badge--full' : 'badge--upcoming'}`}>
                            {isPast ? 'Past Event' : (registrations.length >= (event.max_capacity || 0)) ? 'Full Booking' : 'Upcoming'}
                        </span>
                    </div>

                    <h1 className="event-detail__title">{event.title}</h1>

                    <div className="event-detail__meta">
                        <div className="event-detail__meta-item">
                            <span className="meta-icon">📅</span>
                            <span>
                                {eventDate.toLocaleDateString('en-US', {
                                    weekday: 'long',
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric',
                                })}
                                {' · '}
                                {eventDate.toLocaleTimeString('en-US', {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                })}
                            </span>
                        </div>
                        <div className="event-detail__meta-item">
                            <span className="meta-icon">📍</span>
                            <span>{event.location}</span>
                        </div>
                        <div className="event-detail__meta-item">
                            <span className="meta-icon">👤</span>
                            <span>
                                Organized by <strong>{event.profiles?.full_name || 'Unknown Organizer'}</strong>
                            </span>
                        </div>
                    </div>

                    <div className="event-detail__description">
                        <h2>About This Workshop</h2>
                        <p>{event.description}</p>
                    </div>
                </div>

                {/* Sidebar */}
                <div className="event-detail__sidebar">
                    {/* Attendee Count */}
                    <div className="sidebar-card">
                        <div className="attendee-count">
                            <span className="attendee-count__number">{registrations.length}</span>
                            <span className="attendee-count__label">of {event.max_capacity || '∞'} Spots Taken</span>
                        </div>

                        {error && <div className="alert alert-error" style={{ marginBottom: '1rem' }}>{error}</div>}

                        {!isPast && (
                            <>
                                {!user ? (
                                    <Link to="/login" className="btn btn-primary btn-lg btn-full">
                                        Sign in to RSVP
                                    </Link>
                                ) : profile?.role === 'organizer' ? (
                                    <div className="event-info-message">
                                        You are the organizer. You cannot register for this event.
                                    </div>
                                ) : isRegistered ? (
                                    <button
                                        onClick={handleCancelRSVP}
                                        className="btn btn-outline btn-lg btn-full"
                                        disabled={rsvpLoading}
                                    >
                                        {rsvpLoading ? 'Cancelling...' : '✓ Registered — Cancel RSVP'}
                                    </button>
                                ) : registrations.length >= (event.max_capacity || 0) ? (
                                    <div className="event-full-message">
                                        Event is fully booked.
                                    </div>
                                ) : (
                                    <button
                                        onClick={handleRSVP}
                                        className="btn btn-primary btn-lg btn-full"
                                        disabled={rsvpLoading}
                                    >
                                        {rsvpLoading ? 'Registering...' : 'RSVP Now'}
                                    </button>
                                )}
                            </>
                        )}
                    </div>

                    {/* Attendee List */}
                    <div className="sidebar-card">
                        <h3 className="sidebar-card__title">Attendees</h3>
                        {registrations.length > 0 ? (
                            <ul className="attendee-list">
                                {registrations.map((reg) => (
                                    <li key={reg.id} className="attendee-list__item">
                                        <span className="attendee-avatar">
                                            {reg.profiles?.full_name?.charAt(0)?.toUpperCase() || '?'}
                                        </span>
                                        <span>{reg.profiles?.full_name || 'Anonymous'}</span>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-muted">No one has registered yet. Be the first!</p>
                        )}
                    </div>
                </div>
            </div>

            {/* Success Modal */}
            {
                showSuccessModal && (
                    <div className="modal-overlay" onClick={() => setShowSuccessModal(false)}>
                        <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                            <span className="modal-icon">🎉</span>
                            <h3 className="modal-title">Registration Successful!</h3>
                            <p className="modal-text">
                                You have successfully registered for <strong>{event.title}</strong>.
                                <br />
                                Date: {new Date(event.event_date).toLocaleDateString()}
                            </p>
                            <button
                                className="btn btn-primary btn-full"
                                onClick={() => setShowSuccessModal(false)}
                            >
                                Awesome!
                            </button>
                        </div>
                    </div>
                )
            }
        </div >
    );
}
