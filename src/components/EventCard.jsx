import { Link } from 'react-router-dom';

export default function EventCard({ event }) {
    const eventDate = new Date(event.event_date);
    const formattedDate = eventDate.toLocaleDateString('en-US', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
    const formattedTime = eventDate.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
    });

    const isUpcoming = eventDate > new Date();
    const capacity = event.max_capacity || 0;
    const registered = event.registrations_count || 0;

    // Percentage calculation (capped at 100 for visual sanity, though practically can't exceed if blocked)
    const percentage = capacity > 0 ? Math.min((registered / capacity) * 100, 100) : 0;
    const isFull = registered >= capacity && capacity > 0;

    // Badge Logic
    let badgeText = 'Open';
    let badgeClass = 'event-card__badge--open';

    if (!isUpcoming) {
        badgeText = 'Past';
        badgeClass = ''; // Default style is grey
    } else if (isFull) {
        badgeText = 'Full Booking';
        badgeClass = 'event-card__badge--full';
    } else if (percentage >= 80) {
        badgeText = 'Almost Full';
        badgeClass = 'event-card__badge--almost-full';
    }

    // Progress Bar Color
    let progressClass = 'progress-bar--green';
    if (percentage >= 100) progressClass = 'progress-bar--red';
    else if (percentage >= 80) progressClass = 'progress-bar--orange';

    return (
        <div className={`event-card ${!isUpcoming ? 'event-card--past' : ''}`}>
            <div className={`event-card__badge ${badgeClass}`}>
                {badgeText}
            </div>

            <div className="event-card__content">
                <h3 className="event-card__title">{event.title}</h3>

                <p className="event-card__description">
                    {event.description?.length > 120
                        ? event.description.substring(0, 120) + '...'
                        : event.description}
                </p>

                <div className="event-card__meta">
                    <div className="event-card__meta-item">
                        <span className="meta-icon">📅</span>
                        <span>{formattedDate} · {formattedTime}</span>
                    </div>
                    <div className="event-card__meta-item">
                        <span className="meta-icon">📍</span>
                        <span>{event.location}</span>
                    </div>

                    {/* Capacity Section */}
                    <div className="event-card__meta-item" style={{ marginTop: '0.5rem', display: 'block' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '0.2rem' }}>
                            <span className="meta-icon">👥 {registered} / {capacity} joined</span>
                            <span style={{ fontWeight: '600' }}>{Math.round(percentage)}%</span>
                        </div>
                        <div className="progress-container">
                            <div
                                className={`progress-bar ${progressClass}`}
                                style={{ width: `${percentage}%` }}
                            />
                        </div>
                    </div>
                </div>
            </div>

            <div className="event-card__footer">
                <Link to={`/event/${event.id}`} className="btn btn-primary">
                    View Details
                </Link>
            </div>
        </div>
    );
}
