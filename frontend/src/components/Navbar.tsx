import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/hooks/useAuth';
import { useState } from 'react';
import './Navbar.css';

export const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [showMenu, setShowMenu] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/barber/login');
    setShowMenu(false);
  };

  return (
    <nav className="navbar">
      <div className="navbar__inner">

        {/* Logo */}
        <Link to="/" className="navbar__logo">
          <span className="navbar__logo-icon">💈</span>
          <span className="navbar__logo-name">Barber<span>Pro</span></span>
        </Link>

        <div className="navbar__spacer" />

        {/* Right menu */}
        <div className="navbar__actions">
          {isAuthenticated ? (
            <>
              {/* Mobile: avatar toggle */}
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="navbar__avatar navbar__mobile-toggle"
                aria-label="Menu"
              >
                {user?.name.charAt(0).toUpperCase()}
              </button>

              {/* Desktop: icon links */}
              <div className="navbar__desktop-links">
                <div className="navbar__avatar">
                  {user?.name.charAt(0).toUpperCase()}
                </div>
                <Link to="/barber/dashboard" className="navbar__icon-btn" title="Dashboard">
                  <span>📊</span>
                </Link>
                <Link to="/barber/settings" className="navbar__icon-btn" title="Impostazioni">
                  <span>⚙️</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="navbar__icon-btn navbar__icon-btn--danger"
                  title="Logout"
                >
                  <span>🚪</span>
                </button>
              </div>
            </>
          ) : (
            <Link to="/barber/login" className="navbar__icon-btn navbar__icon-btn--accent" title="Login barbiere">
              <span>🔑</span>
            </Link>
          )}
        </div>
      </div>

      {/* Mobile dropdown */}
      {showMenu && isAuthenticated && (
        <>
          <div
            className="navbar__overlay"
            onClick={() => setShowMenu(false)}
          />
          <div className="navbar__dropdown">
            <div className="navbar__dropdown-header">
              <div className="navbar__avatar">{user?.name.charAt(0).toUpperCase()}</div>
              <div>
                <p className="navbar__dropdown-name">{user?.name}</p>
                <p className="navbar__dropdown-role">Barbiere</p>
              </div>
            </div>
            <Link
              to="/barber/dashboard"
              onClick={() => setShowMenu(false)}
              className="navbar__dropdown-item"
            >
              <span>📊</span>
              Dashboard
            </Link>
            <Link
              to="/barber/settings"
              onClick={() => setShowMenu(false)}
              className="navbar__dropdown-item"
            >
              <span>⚙️</span>
              Impostazioni
            </Link>
            <button
              onClick={handleLogout}
              className="navbar__dropdown-item navbar__dropdown-item--danger"
            >
              <span>🚪</span>
              Logout
            </button>
          </div>
        </>
      )}
    </nav>
  );
};