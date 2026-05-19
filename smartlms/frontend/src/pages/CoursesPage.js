// src/pages/CoursesPage.js
import React, { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import API from '../api/api';

const CATEGORIES = ['All', 'Web Development', 'Machine Learning', 'Database', 'DevOps', 'Mobile'];
const COLORS = ['#6366f1', '#0d9488', '#f59e0b', '#ec4899', '#10b981', '#3b82f6'];

export default function CoursesPage() {
  const [courses, setCourses]         = useState([]);
  const [loading, setLoading]         = useState(true);
  const [search, setSearch]           = useState('');
  const [category, setCategory]       = useState('All');
  const [enrollingId, setEnrollingId] = useState(null);
  const [message, setMessage]         = useState('');

  useEffect(() => {
    fetchCourses();
  }, [search, category]);

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search)            params.search = search;
      if (category !== 'All') params.category = category;

      const res = await API.get('/courses', { params });
      setCourses(res.data.courses);
    } catch (err) {
      console.error('Courses fetch error:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async (courseId) => {
    setEnrollingId(courseId);
    setMessage('');
    try {
      const res = await API.post(`/enroll/${courseId}`);
      setMessage('✅ ' + res.data.message);
    } catch (err) {
      setMessage('❌ ' + (err.response?.data?.error || 'Enrollment failed'));
    } finally {
      setEnrollingId(null);
    }
  };

  return (
    <div style={styles.layout}>
      <Sidebar />

      <main style={styles.main}>
        {/* Page Header */}
        <div style={styles.header}>
          <div>
            <h2 style={styles.pageTitle}>📚 Browse Courses</h2>
            <p style={styles.pageSubtitle}>Find and enroll in courses that match your goals</p>
          </div>
        </div>

        {/* Message Toast */}
        {message && (
          <div
            style={{
              ...styles.toast,
              background: message.startsWith('✅') ? '#d1fae5' : '#fee2e2',
              color: message.startsWith('✅') ? '#065f46' : '#991b1b',
            }}
          >
            {message}
          </div>
        )}

        {/* Search + Filter Row */}
        <div style={styles.filterRow}>
          <input
            type="text"
            placeholder="🔍  Search courses..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={styles.searchInput}
          />
          <div style={styles.categoryTabs}>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                style={styles.catBtn(category === cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Courses Grid */}
        {loading ? (
          <div style={styles.loader}>Loading courses...</div>
        ) : courses.length === 0 ? (
          <div style={styles.loader}>No courses found. Try a different search.</div>
        ) : (
          <div style={styles.grid}>
            {courses.map((course, i) => (
              <div key={course._id} style={styles.courseCard(COLORS[i % COLORS.length])}>
                {/* Thumbnail placeholder */}
                <div style={styles.thumbnail(COLORS[i % COLORS.length])}>
                  <span style={{ fontSize: 36 }}>
                    {course.category === 'Machine Learning' ? '🤖' :
                     course.category === 'Web Development' ? '💻' :
                     course.category === 'Database'        ? '🗄️' :
                     course.category === 'DevOps'          ? '⚙️' :
                     course.category === 'Mobile'          ? '📱' : '📖'}
                  </span>
                </div>

                {/* Card Body */}
                <div style={styles.cardBody}>
                  <span style={styles.categoryBadge(COLORS[i % COLORS.length])}>
                    {course.category}
                  </span>
                  <h3 style={styles.courseTitle}>{course.title}</h3>
                  <p style={styles.courseDesc}>
                    {course.description?.slice(0, 80) || 'No description available.'}...
                  </p>

                  <div style={styles.courseMeta}>
                    <span>👨‍🏫 {course.trainer?.name || 'Trainer'}</span>
                    <span>📖 {course.lessons?.length || 0} lessons</span>
                    <span>👥 {course.enrolledCount} enrolled</span>
                  </div>

                  <button
                    onClick={() => handleEnroll(course._id)}
                    disabled={enrollingId === course._id}
                    style={styles.enrollBtn(COLORS[i % COLORS.length])}
                  >
                    {enrollingId === course._id ? 'Enrolling...' : '+ Enroll Now'}
                  </button>
                </div>
              </div>
            ))}
          </div>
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
    marginBottom: 24,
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
  toast: {
    padding: '12px 18px',
    borderRadius: 10,
    fontSize: 14,
    fontWeight: 500,
    marginBottom: 16,
  },
  filterRow: {
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
    marginBottom: 24,
  },
  searchInput: {
    border: '1.5px solid #e2e8f0',
    borderRadius: 12,
    padding: '12px 16px',
    fontSize: 14,
    outline: 'none',
    background: '#fff',
    width: '100%',
    maxWidth: 400,
    boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
  },
  categoryTabs: {
    display: 'flex',
    gap: 8,
    flexWrap: 'wrap',
  },
  catBtn: (active) => ({
    padding: '7px 16px',
    borderRadius: 99,
    border: 'none',
    background: active ? '#6366f1' : '#fff',
    color: active ? '#fff' : '#475569',
    fontSize: 13,
    fontWeight: 500,
    cursor: 'pointer',
    boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
    transition: 'all 0.15s',
  }),
  loader: {
    textAlign: 'center',
    color: '#64748b',
    fontSize: 15,
    marginTop: 60,
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: 20,
  },
  courseCard: (color) => ({
    background: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
    boxShadow: '0 4px 16px rgba(0,0,0,0.07)',
    border: `1px solid ${color}22`,
    transition: 'transform 0.2s',
  }),
  thumbnail: (color) => ({
    background: `${color}18`,
    height: 120,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  }),
  cardBody: {
    padding: '16px 18px 20px',
  },
  categoryBadge: (color) => ({
    display: 'inline-block',
    padding: '3px 10px',
    borderRadius: 99,
    fontSize: 11,
    fontWeight: 600,
    background: `${color}18`,
    color,
    marginBottom: 8,
  }),
  courseTitle: {
    fontSize: 14,
    fontWeight: 700,
    color: '#1e293b',
    marginBottom: 6,
    lineHeight: 1.4,
  },
  courseDesc: {
    fontSize: 12,
    color: '#64748b',
    lineHeight: 1.5,
    marginBottom: 12,
  },
  courseMeta: {
    display: 'flex',
    gap: 10,
    fontSize: 11,
    color: '#94a3b8',
    marginBottom: 14,
    flexWrap: 'wrap',
  },
  enrollBtn: (color) => ({
    width: '100%',
    padding: '10px',
    borderRadius: 10,
    border: 'none',
    background: color,
    color: '#fff',
    fontSize: 13,
    fontWeight: 700,
    cursor: 'pointer',
    transition: 'opacity 0.2s',
  }),
};
