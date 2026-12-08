import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { user, token, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={token ? (role === 'doctor' ? '/doctor' : '/my-appointments') : '/'} className="brand">
          <span className="brand-mark">M</span>
          <span>MediSlot Clinic</span>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          {!token && (
            <NavLink to="/" end className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              Sign In
            </NavLink>
          )}

          {token && role !== 'doctor' && (
            <>
              <NavLink to="/book" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
                Book Appointment
              </NavLink>
              <NavLink
                to="/my-appointments"
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              >
                My Appointments
              </NavLink>
            </>
          )}

          {token && role === 'doctor' && (
            <NavLink to="/doctor" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              Doctor Panel
            </NavLink>
          )}
        </nav>

        {token && (
          <div className="nav-user">
            <span className="user-pill">
              <span>{user?.name || 'User'}</span>
              <span className="role-tag">{role}</span>
            </span>
            <button type="button" className="btn-logout" onClick={handleLogout}>
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
