import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { fetchUserRegistrations } from '../hooks/useRegistrations';
import { Link } from 'react-router-dom';

export default function MyEventsPage() {
    const { user } = useAuth();
    const [registrations, setRegistrations] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user) {
            fetchUserRegistrations(user.id)
                .then(setRegistrations)
                .catch(err => console.error(err))
                .finally(() => setLoading(false));
        }
    }, [user]);

    if (loading) {
        return (
            <div className="loading-screen">
                <div className="spinner" />
                <p>Loading your events...</p>
            </div>
        );
    }

    return (
        <div className="landing-page" style={{ paddingTop: '2rem' }}>
            <div className="section-header">
                <h1 className="section-title">My Registered Events</h1>
                <p className="section-subtitle">Events you are attending.</p>
            </div>

            {registrations.length === 0 ? (
                <div className="empty-state">
                    <span className="empty-state__icon">🎫</span>
                    <p>You haven't registered for any events yet.</p>
                    <Link to="/" className="btn btn-primary">Browse Events</Link>
                </div>
            ) : (
                <div className="events-grid">
                    {registrations.map(reg => {
                        const event = reg.events;
                        if (!event) return null;
                        const eventDate = new Date(event.event_date);

                        return (
                            <div key={reg.id} className="event-card">
                                {/* Simple Card Structure */}
                                <div className="event-card__content">
                                    <h3 className="event-card__title">{event.title}</h3>
                                    <div className="event-card__meta">
                                        <div className="event-card__meta-item">
                                            <span className="meta-icon">📅</span>
                                            <span>{eventDate.toLocaleDateString()} · {eventDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                        </div>
                                        <div className="event-card__meta-item">
                                            <span className="meta-icon">📍</span>
                                            <span>{event.location}</span>
                                        </div>
                                    </div>

                                    {event.whatsapp_group_url && (
                                        <div style={{ marginTop: '1rem' }}>
                                            <a
                                                href={event.whatsapp_group_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="btn btn-sm btn-outline"
                                                style={{ width: '100%', borderColor: '#25D366', color: '#25D366' }}
                                            >
                                                💬 WhatsApp Group
                                            </a>
                                        </div>
                                    )}
                                </div>
                                <div className="event-card__footer">
                                    <Link to={`/event/${event.id}`} className="btn btn-primary">
                                        View Details
                                    </Link>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
