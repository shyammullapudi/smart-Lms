// src/components/Sidebar.js
import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { label: 'Dashboard',  icon: '📊', path: '/dashboard' },
  { label: 'My Courses', icon: '📚', path: '/courses'   },
  { label: 'Quizzes',    icon: '📝', path: '/quiz/demo' },
];

const adminItems = [
  { label: 'Admin Panel', icon: '🛡️', path: '/admin' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate         = useNavigate();
  const location         = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  const allItems = user?.role === 'admin' ? [...navItems, ...adminItems] : navItems;

  return (
    <aside style={styles.sidebar}>
      {/* Logo */}
      <div style={styles.logo}>
        <span style={{ fontSize: 26 }}>🎓</span>
        <span>SmartLMS</span>
      </div>

      {/* Navigation Links */}
      <nav style={{ flex: 1, marginTop: 12 }}>
        {allItems.map((item) => (
          <div
            key={item.path}
            style={styles.navItem(isActive(item.path))}
            onClick={() => navigate(item.path)}
          >
            <span style={{ fontSize: 18 }}>{item.icon}</span>
            <span>{item.label}</span>
          </div>
        ))}
      </nav>

      {/* User Info + Logout */}
      <div style={styles.userBox}>
        <div style={styles.avatar}>
          {user?.name?.charAt(0).toUpperCase() || 'U'}
        </div>
        <div style={{ flex: 1 }}>
          <div style={styles.userName}>{user?.name || 'Student'}</div>
          <div style={styles.userRole}>{user?.role || 'student'}</div>
        </div>
        <button onClick={handleLogout} style={styles.logoutBtn} title="Logout">
          🚪
        </button>
      </div>
    </aside>
  );
}

const styles = {
  sidebar: {
    width: 230,
    minHeight: '100vh',
    background: 'linear-gradient(180deg, #1e3a5f 0%, #162f58 100%)',
    display: 'flex',
    flexDirection: 'column',
    position: 'fixed',
    left: 0,
    top: 0,
    bottom: 0,
    zIndex: 100,
    boxShadow: '4px 0 20px rgba(0,0,0,0.15)',
  },
  logo: {
    padding: '28px 20px 20px',
    borderBottom: '1px solid rgba(255,255,255,0.1)',
    color: '#fff',
    fontWeight: 800,
    fontSize: 20,
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    letterSpacing: '-0.3px',
  },
  navItem: (active) => ({
    padding: '13px 20px',
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    color: active ? '#fff' : 'rgba(255,255,255,0.55)',
    background: active ? 'rgba(99,102,241,0.35)' : 'transparent',
    borderLeft: active ? '3px solid #6366f1' : '3px solid transparent',
    cursor: 'pointer',
    fontSize: 14,
    fontWeight: active ? 600 : 400,
    transition: 'all 0.18s ease',
  }),
  userBox: {
    padding: '16px 18px',
    borderTop: '1px solid rgba(255,255,255,0.1)',
    display: 'flex',
    alignItems: 'center',
    gap: 10,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: '50%',
    background: '#6366f1',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 700,
    fontSize: 14,
    flexShrink: 0,
  },
  userName: {
    color: '#fff',
    fontSize: 13,
    fontWeight: 600,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    maxWidth: 100,
  },
  userRole: {
    color: 'rgba(255,255,255,0.45)',
    fontSize: 11,
    textTransform: 'capitalize',
  },
  logoutBtn: {
    background: 'transparent',
    border: 'none',
    fontSize: 18,
    cursor: 'pointer',
    padding: 4,
    borderRadius: 6,
    transition: 'background 0.15s',
  },
};
