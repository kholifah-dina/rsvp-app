import { useState, useEffect } from 'react';
import { fetchEvents } from '../hooks/useEvents';
import EventCard from '../components/EventCard';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

export default function LandingPage() {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [filter, setFilter] = useState('all'); // all, upcoming, full, past
    const { user } = useAuth();

    useEffect(() => {
        const loadEvents = async () => {
            try {
                const data = await fetchEvents();
                setEvents(data);
            } catch (err) {
                console.error('Error loading events:', err.message);
            } finally {
                setLoading(false);
            }
        };
        loadEvents();
    }, []);

    const getFilteredEvents = () => {
        let filtered = events;

        // Search Filter
        if (searchQuery) {
            const q = searchQuery.toLowerCase();
            filtered = filtered.filter((e) => e.title.toLowerCase().includes(q));
        }

        // Category Filter
        const now = new Date();
        if (filter === 'upcoming') {
            // Upcoming AND NOT Full (Open for booking)
            filtered = filtered.filter((e) => {
                const isFuture = new Date(e.event_date) > now;
                const isFull = (e.registrations_count || 0) >= (e.max_capacity || 0);
                return isFuture && !isFull;
            });
        } else if (filter === 'full') {
            // Full Booking
            filtered = filtered.filter((e) => {
                const isFull = (e.registrations_count || 0) >= (e.max_capacity || 0);
                return isFull && (e.max_capacity || 0) > 0;
            });
        } else if (filter === 'past') {
            // Past Events
            filtered = filtered.filter((e) => new Date(e.event_date) <= now);
        }

        return filtered;
    };

    const filteredEvents = getFilteredEvents();

    return (
        <div className="landing-page">
            {/* Hero Section */}
            <section className="hero">
                <div className="hero-content">
                    <h1 className="hero-title">
                        Discover & Join
                        <span className="hero-title--accent"> Amazing Workshops</span>
                    </h1>
                    <p className="hero-subtitle">
                        Find the best workshops, RSVP instantly, and learn something new.
                        Whether you're a beginner or expert, there's a workshop for you.
                    </p>
                    {!user && (
                        <div className="hero-actions">
                            <Link to="/register" className="btn btn-primary btn-lg">
                                Get Started
                            </Link>
                            <Link to="/login" className="btn btn-outline btn-lg">
                                Sign In
                            </Link>
                        </div>
                    )}
                </div>
                <div className="hero-decoration">
                    <div className="hero-blob hero-blob--1" />
                    <div className="hero-blob hero-blob--2" />
                    <div className="hero-blob hero-blob--3" />
                </div>
            </section>

            {/* Events Section with Search & Filter */}
            <section className="events-section">
                <div className="section-header">
                    <h2 className="section-title">Explore Events</h2>
                    <p className="section-subtitle">Find your next learning experience.</p>
                </div>

                {/* Filters */}
                <div className="filters-section">
                    <input
                        type="text"
                        className="search-input"
                        placeholder="Search events by title..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    <div className="filter-buttons">
                        {['all', 'upcoming', 'full', 'past'].map((f) => (
                            <button
                                key={f}
                                className={`filter-btn ${filter === f ? 'active' : ''}`}
                                onClick={() => setFilter(f)}
                            >
                                {f.charAt(0).toUpperCase() + f.slice(1)}
                            </button>
                        ))}
                    </div>
                </div>

                {loading ? (
                    <div className="loading-screen">
                        <div className="spinner" />
                        <p>Loading events...</p>
                    </div>
                ) : filteredEvents.length === 0 ? (
                    <div className="empty-state">
                        <span className="empty-state__icon">🔍</span>
                        <p>No events found matching your criteria.</p>
                        <button
                            className="btn btn-outline"
                            onClick={() => { setSearchQuery(''); setFilter('all'); }}
                        >
                            Clear Filters
                        </button>
                    </div>
                ) : (
                    <div className="events-grid">
                        {filteredEvents.map((event) => (
                            <EventCard key={event.id} event={event} />
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}
