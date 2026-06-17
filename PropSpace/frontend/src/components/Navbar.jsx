import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="navbar__inner container">
        <Link to="/" className="navbar__brand">
          Prop<span>Space</span>
        </Link>

        <nav className="navbar__links">
          <NavLink to="/" end className="navbar__link">
            Explore
          </NavLink>

          {isAuthenticated ? (
            <>
              <NavLink to="/my-listings" className="navbar__link">
                My Listings
              </NavLink>
              <NavLink to="/properties/new" className="navbar__link">
                + Add Listing
              </NavLink>
              <NavLink to="/profile" className="navbar__link">
                {user?.name || user?.username}
              </NavLink>
              <button className="btn btn--ghost btn--sm" onClick={handleLogout} type="button">
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className="navbar__link">
                Login
              </NavLink>
              <Link to="/register" className="btn btn--primary btn--sm">
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
