/**
 * components/AppLayout.jsx
 *
 * Top navbar + page wrapper for authenticated views.
 */

import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function AppLayout({ children }) {
  const { email, role, walletAddress, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  const canOfficer = role === 'OFFICER' || role === 'REGISTRAR' || role === 'ADMIN';
  const canAdmin = role === 'ADMIN';

  return (
    <>
      <nav className="navbar" aria-label="Main navigation">
        <div className="navbar-inner">
          <Link to="/" className="navbar-brand">
            Terra <span>Ledger</span>
          </Link>

          <div className="navbar-links">
            <NavLink to="/citizen" className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}>
              Citizen
            </NavLink>
            {canOfficer && (
              <NavLink to="/officer" className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}>
                {role === 'REGISTRAR' ? 'Registrar & Officer' : 'Officer'}
              </NavLink>
            )}
            {canAdmin && (
              <NavLink to="/admin" className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}>
                Admin
              </NavLink>
            )}
            <NavLink to="/verify" className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}>
              Verify File
            </NavLink>
            <NavLink to="/skeleton" className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}>
              Skeleton
            </NavLink>
          </div>

          <div className="navbar-user">
            {walletAddress && (
              <span className="navbar-role" title={walletAddress}>
                {walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}
              </span>
            )}
            {email && (
              <span className="navbar-email" title={email}>
                {email}
              </span>
            )}
            {role && <span className="navbar-role">{role}</span>}
            <button
              className="navbar-logout"
              onClick={handleLogout}
              type="button"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      <main className="page-content">{children}</main>
    </>
  );
}
