/**
 * components/AppLayout.jsx
 *
 * Sticky editorial NavBar (auto-hides on scroll down, shows on scroll up)
 * + mobile overlay menu + GrainOverlay + Footer.
 */

import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import GrainOverlay from './GrainOverlay.jsx';
import Footer from './Footer.jsx';
import BrandLogo from './BrandLogo.jsx';

export default function AppLayout({ children, transparentHero = false, hideFooter = false }) {
  const { isAuthenticated, email, role, walletAddress, logout } = useAuth();
  const navigate = useNavigate();

  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 32);
      if (y > 120 && y > lastY) {
        setHidden(true);
      } else {
        setHidden(false);
      }
      lastY = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  function handleLogout() {
    logout();
    setMenuOpen(false);
    navigate('/login', { replace: true });
  }

  const canOfficer = role === 'OFFICER' || role === 'REGISTRAR' || role === 'ADMIN';
  const canAdmin = role === 'ADMIN';

  const navClass = [
    'navbar',
    transparentHero && !scrolled ? 'navbar-transparent' : 'navbar-solid',
    hidden && !menuOpen ? 'navbar-hidden' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="app-shell">
      <GrainOverlay />

      <nav className={navClass} aria-label="Main navigation">
        <div className="navbar-inner">
          <Link to="/" className="navbar-brand" onClick={() => setMenuOpen(false)}>
            <BrandLogo />
          </Link>

          <div className="navbar-links">
            <NavLink to="/" end className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}>
              Overview
            </NavLink>
            {isAuthenticated && (
              <NavLink to="/citizen" className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}>
                Citizen
              </NavLink>
            )}
            {isAuthenticated && canOfficer && (
              <NavLink to="/officer" className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}>
                {role === 'REGISTRAR' ? 'Registrar' : 'Officer'}
              </NavLink>
            )}
            {isAuthenticated && canAdmin && (
              <NavLink to="/admin" className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}>
                Admin
              </NavLink>
            )}
            {isAuthenticated && (
              <NavLink to="/verify" className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}>
                Verify
              </NavLink>
            )}
            <NavLink to="/skeleton" className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}>
              Skeleton
            </NavLink>
          </div>

          <div className="navbar-user">
            {isAuthenticated ? (
              <>
                {walletAddress && (
                  <span className="mono-pill" title={walletAddress}>
                    {walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}
                  </span>
                )}
                {email && (
                  <span className="navbar-email" title={email}>
                    {email}
                  </span>
                )}
                {role && <span className="mono-pill mono-pill-ink">{role}</span>}
                <button className="navbar-logout" onClick={handleLogout} type="button">
                  Logout
                </button>
              </>
            ) : (
              <Link to="/login" className="btn btn-primary btn-sm">
                <span className="btn-label">Sign In</span>
                <span className="btn-arrow-box" aria-hidden="true">
                  <span className="btn-arrow-icon btn-arrow-out">↗</span>
                  <span className="btn-arrow-icon btn-arrow-in">↗</span>
                </span>
              </Link>
            )}

            <button
              type="button"
              className="navbar-menu-btn"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-label="Toggle navigation menu"
            >
              {menuOpen ? 'CLOSE' : 'MENU'}
            </button>
          </div>
        </div>
      </nav>

      {menuOpen && (
        <div className="mobile-menu-overlay" role="dialog" aria-label="Mobile navigation">
          <div className="mobile-menu-links">
            <Link to="/" onClick={() => setMenuOpen(false)}>Overview</Link>
            {isAuthenticated ? (
              <>
                <Link to="/citizen" onClick={() => setMenuOpen(false)}>Citizen Workspace</Link>
                {canOfficer && <Link to="/officer" onClick={() => setMenuOpen(false)}>Officer & Registrar</Link>}
                {canAdmin && <Link to="/admin" onClick={() => setMenuOpen(false)}>Admin</Link>}
                <Link to="/verify" onClick={() => setMenuOpen(false)}>Verify File</Link>
                <Link to="/skeleton" onClick={() => setMenuOpen(false)}>M0 Skeleton</Link>
                <button type="button" className="mobile-menu-logout" onClick={handleLogout}>
                  Logout ({email})
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMenuOpen(false)}>Sign In</Link>
                <Link to="/register" onClick={() => setMenuOpen(false)}>Register</Link>
                <Link to="/skeleton" onClick={() => setMenuOpen(false)}>M0 Skeleton</Link>
              </>
            )}
          </div>
        </div>
      )}

      <main className={transparentHero ? 'page-main-flush' : 'page-content'}>{children}</main>

      {!hideFooter && <Footer />}
    </div>
  );
}
