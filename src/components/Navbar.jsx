import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
    const { user, profile, signOut } = useAuth();
    const navigate = useNavigate();

    const handleSignOut = async () => {
        await signOut();
        navigate('/');
    };

    return (
        <nav className="navbar">
            <div className="navbar-container">
                <Link to="/" className="navbar-brand">
                    <span className="brand-icon">🎯</span>
                    <span className="brand-text">WorkshopHub</span>
                </Link>

                <div className="navbar-links">
                    <Link to="/" className="nav-link">Events</Link>

                    {user && profile ? (
                        <>
                            {profile.role === 'organizer' && (
                                <Link to="/dashboard" className="nav-link">Dashboard</Link>
                            )}
                            {profile.role === 'attendee' && (
                                <Link to="/my-events" className="nav-link">My Events</Link>
                            )}
                            <div className="nav-user">
                                <span className="nav-user-name">{profile.full_name}</span>
                                <span className="nav-user-role">{profile.role}</span>
                            </div>
                            <button onClick={handleSignOut} className="btn btn-outline btn-sm">
                                Sign Out
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="nav-link">Login</Link>
                            <Link to="/register" className="btn btn-primary btn-sm">
                                Sign Up
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
}
