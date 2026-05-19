// src/pages/AdminPage.js
import React, { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import API from '../api/api';

export default function AdminPage() {
  const [stats, setStats]   = useState(null);
  const [users, setUsers]   = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      const [statsRes, usersRes] = await Promise.all([
        API.get('/admin/stats'),
        API.get('/admin/users'),
      ]);
      setStats(statsRes.data);
      setUsers(usersRes.data);
    } catch (err) {
      console.error('Admin fetch error:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const roleColor = (role) => {
    if (role === 'admin')   return { bg: '#fef3c7', text: '#92400e' };
    if (role === 'trainer') return { bg: '#dbeafe', text: '#1d4ed8' };
    return { bg: '#d1fae5', text: '#065f46' };
  };

  return (
    <div style={styles.layout}>
      <Sidebar />

      <main style={styles.main}>
        <div style={styles.header}>
          <h2 style={styles.pageTitle}>🛡️ Admin Panel</h2>
          <p style={styles.pageSubtitle}>Platform-wide statistics and user management</p>
        </div>

        {loading ? (
          <div style={styles.loader}>Loading admin data...</div>
        ) : (
          <>
            {/* Stats Cards */}
            {stats && (
              <div style={styles.statsGrid}>
                {[
                  { label: 'Total Students',    value: stats.totalStudents,    icon: '🎓', color: '#6366f1' },
                  { label: 'Total Trainers',    value: stats.totalTrainers,    icon: '👨‍🏫', color: '#0d9488' },
                  { label: 'Total Courses',     value: stats.totalCourses,     icon: '📚', color: '#f59e0b' },
                  { label: 'Total Enrollments', value: stats.totalEnrollments, icon: '📋', color: '#ec4899' },
                  { label: 'Avg. Progress',     value: `${stats.avgProgress}%`, icon: '📈', color: '#16a34a' },
                ].map((s, i) => (
                  <div key={i} style={styles.statCard(s.color)}>
                    <div style={{ fontSize: 30, marginBottom: 8 }}>{s.icon}</div>
                    <div style={styles.statNumber(s.color)}>{s.value}</div>
                    <div style={styles.statLabel}>{s.label}</div>
                  </div>
                ))}
              </div>
            )}

            {/* Users Table */}
            <div style={styles.tableCard}>
              <h3 style={styles.cardTitle}>👥 All Users ({users.length})</h3>
              <div style={{ overflowX: 'auto' }}>
                <table style={styles.table}>
                  <thead>
                    <tr style={styles.theadRow}>
                      <th style={styles.th}>#</th>
                      <th style={styles.th}>Name</th>
                      <th style={styles.th}>Email</th>
                      <th style={styles.th}>Role</th>
                      <th style={styles.th}>Streak</th>
                      <th style={styles.th}>Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user, i) => {
                      const rc = roleColor(user.role);
                      return (
                        <tr key={user._id} style={styles.tbodyRow(i)}>
                          <td style={styles.td}>{i + 1}</td>
                          <td style={{ ...styles.td, fontWeight: 600 }}>{user.name}</td>
                          <td style={{ ...styles.td, color: '#64748b' }}>{user.email}</td>
                          <td style={styles.td}>
                            <span style={{ background: rc.bg, color: rc.text, padding: '3px 10px', borderRadius: 99, fontSize: 12, fontWeight: 600 }}>
                              {user.role}
                            </span>
                          </td>
                          <td style={{ ...styles.td, textAlign: 'center' }}>🔥 {user.streak || 0}</td>
                          <td style={{ ...styles.td, color: '#94a3b8', fontSize: 12 }}>
                            {new Date(user.createdAt).toLocaleDateString('en-IN')}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

const styles = {
  layout: {
    display: 'flex',
    minHeight: '100vh',
    background: '#f0f4ff',
  },
  main: {
    marginLeft: 230,
    padding: '32px 36px',
    flex: 1,
  },
  header: {
    marginBottom: 28,
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: 800,
    color: '#1e293b',
    letterSpacing: '-0.4px',
  },
  pageSubtitle: {
    color: '#64748b',
    fontSize: 14,
    marginTop: 4,
  },
  loader: {
    textAlign: 'center',
    color: '#64748b',
    fontSize: 15,
    marginTop: 60,
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(5, 1fr)',
    gap: 16,
    marginBottom: 28,
  },
  statCard: (color) => ({
    background: '#fff',
    borderRadius: 16,
    padding: '20px',
    borderTop: `4px solid ${color}`,
    boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
    textAlign: 'center',
  }),
  statNumber: (color) => ({
    fontSize: 28,
    fontWeight: 800,
    color,
  }),
  statLabel: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 4,
    fontWeight: 500,
  },
  tableCard: {
    background: '#fff',
    borderRadius: 16,
    padding: '22px 24px',
    boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 700,
    color: '#1e293b',
    marginBottom: 18,
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: 14,
  },
  theadRow: {
    background: '#f8fafc',
  },
  th: {
    textAlign: 'left',
    padding: '12px 14px',
    fontSize: 12,
    fontWeight: 600,
    color: '#94a3b8',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    borderBottom: '1px solid #e2e8f0',
  },
  tbodyRow: (i) => ({
    background: i % 2 === 0 ? '#fff' : '#fafafa',
    transition: 'background 0.15s',
  }),
  td: {
    padding: '12px 14px',
    borderBottom: '1px solid #f1f5f9',
    color: '#1e293b',
  },
};
