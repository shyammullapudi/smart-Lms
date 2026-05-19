// src/pages/Dashboard.js
import React, { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import API from '../api/api';

export default function Dashboard() {
  const { user }                          = useAuth();
  const [enrollments, setEnrollments]     = useState([]);
  const [aiData, setAiData]               = useState(null);
  const [loading, setLoading]             = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Fetch enrolled courses and AI recommendations at the same time
      const [enrollRes, aiRes] = await Promise.all([
        API.get('/enroll/my-courses'),
        API.get('/ai/recommendations'),
      ]);
      setEnrollments(enrollRes.data);
      setAiData(aiRes.data);
    } catch (err) {
      console.error('Dashboard load error:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const overallProgress =
    enrollments.length > 0
      ? Math.round(enrollments.reduce((sum, e) => sum + e.progress, 0) / enrollments.length)
      : 0;

  const courseColors = ['#6366f1', '#0d9488', '#f59e0b', '#ec4899', '#10b981', '#3b82f6'];

  return (
    <div style={styles.layout}>
      <Sidebar />

      <main style={styles.main}>
        {/* Welcome Header */}
        <div style={styles.header}>
          <div>
            <h2 style={styles.welcomeText}>
              Welcome back, {user?.name?.split(' ')[0] || 'Student'}! 👋
            </h2>
            <p style={styles.subText}>
              You're on a{' '}
              <strong style={{ color: '#f59e0b' }}>🔥 {user?.streak || 0}-day streak</strong>{' '}
              — keep going!
            </p>
          </div>
          <div style={styles.dateBadge}>
            📅 {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
          </div>
        </div>

        {loading ? (
          <div style={styles.loader}>Loading your dashboard...</div>
        ) : (
          <>
            {/* Stat Cards */}
            <div style={styles.statsRow}>
              {[
                { label: 'Enrolled Courses',  value: enrollments.length,  color: '#6366f1', icon: '📚' },
                { label: 'Avg. Progress',      value: `${overallProgress}%`, color: '#0d9488', icon: '📈' },
                { label: 'Day Streak',         value: `${user?.streak || 0}`, color: '#f59e0b', icon: '🔥' },
                { label: 'Completed',          value: enrollments.filter(e => e.progress === 100).length, color: '#16a34a', icon: '✅' },
              ].map((stat, i) => (
                <div key={i} style={styles.statCard(stat.color)}>
                  <div style={{ fontSize: 28, marginBottom: 6 }}>{stat.icon}</div>
                  <div style={styles.statNumber(stat.color)}>{stat.value}</div>
                  <div style={styles.statLabel}>{stat.label}</div>
                </div>
              ))}
            </div>

            {/* Middle: Courses + AI */}
            <div style={styles.gridTwo}>
              {/* My Enrolled Courses */}
              <div style={styles.card}>
                <h3 style={styles.cardTitle}>📚 My Courses</h3>
                {enrollments.length === 0 ? (
                  <p style={styles.emptyText}>You haven't enrolled in any courses yet.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    {enrollments.map((enroll, i) => (
                      <div
                        key={enroll._id}
                        style={styles.courseRow(courseColors[i % courseColors.length])}
                      >
                        <div style={styles.courseTitle}>
                          {enroll.course?.title || 'Untitled Course'}
                        </div>
                        <div style={styles.courseInstructor}>
                          👨‍🏫 {enroll.course?.trainer?.name || 'Trainer'} •{' '}
                          {enroll.course?.lessons?.length || 0} lessons
                        </div>
                        {/* Progress Bar */}
                        <div style={styles.progressTrack}>
                          <div
                            style={styles.progressFill(
                              enroll.progress,
                              courseColors[i % courseColors.length]
                            )}
                          />
                        </div>
                        <div style={styles.progressLabel}>
                          {enroll.progress}% complete
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* AI Insights Panel */}
              <div>
                <div style={styles.aiCard}>
                  <h3 style={{ color: '#fff', fontSize: 15, fontWeight: 700, marginBottom: 4 }}>
                    🤖 AI Personalized Insights
                  </h3>
                  <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 12, marginBottom: 16 }}>
                    Based on your learning behaviour
                  </p>

                  {aiData?.insights?.length > 0 ? (
                    aiData.insights.map((insight, i) => (
                      <div key={i} style={styles.insightRow}>
                        <span style={{ fontSize: 20 }}>
                          {insight.type === 'strength' ? '💪' : insight.type === 'alert' ? '⚠️' : insight.type === 'praise' ? '🔥' : '💡'}
                        </span>
                        <div>
                          <span style={styles.insightBadge(insight.type)}>
                            {insight.type === 'strength' ? 'Strength' : insight.type === 'alert' ? 'Review Needed' : insight.type === 'praise' ? 'Achievement' : 'Tip'}
                          </span>
                          <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: 13, marginTop: 5 }}>
                            {insight.message}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 13 }}>
                      Enroll in courses to get AI insights!
                    </p>
                  )}
                </div>

                {/* Suggestions */}
                {aiData?.suggestions?.length > 0 && (
                  <div style={{ ...styles.card, marginTop: 16 }}>
                    <h3 style={styles.cardTitle}>✨ Recommended for You</h3>
                    {aiData.suggestions.map((course) => (
                      <div key={course._id} style={styles.suggestionRow}>
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 600 }}>{course.title}</div>
                          <div style={{ fontSize: 12, color: '#6366f1', marginTop: 2 }}>
                            {course.category}
                          </div>
                        </div>
                        <span style={{ fontSize: 12, color: '#94a3b8' }}>
                          {course.enrolledCount} enrolled
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Overall Progress Bar */}
            <div style={styles.overallCard}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                <span style={{ color: '#fff', fontWeight: 700, fontSize: 15 }}>
                  📈 Overall Learning Progress
                </span>
                <span style={{ color: '#93c5fd', fontWeight: 700 }}>{overallProgress}%</span>
              </div>
              <div style={{ height: 14, background: 'rgba(255,255,255,0.15)', borderRadius: 99 }}>
                <div
                  style={{
                    height: '100%',
                    width: `${overallProgress}%`,
                    background: 'linear-gradient(90deg, #6366f1, #0d9488)',
                    borderRadius: 99,
                    transition: 'width 1.5s ease',
                  }}
                />
              </div>
              <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: 12, marginTop: 8 }}>
                {enrollments.reduce((sum, e) => sum + e.completedLessons?.length, 0)} lessons
                completed across {enrollments.length} courses
              </p>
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
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 28,
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: 800,
    color: '#1e293b',
    letterSpacing: '-0.4px',
  },
  subText: {
    color: '#64748b',
    fontSize: 14,
    marginTop: 5,
  },
  dateBadge: {
    background: '#fff',
    padding: '10px 16px',
    borderRadius: 10,
    fontSize: 13,
    color: '#475569',
    fontWeight: 500,
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
  },
  loader: {
    textAlign: 'center',
    color: '#64748b',
    fontSize: 15,
    marginTop: 60,
  },
  statsRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: 16,
    marginBottom: 24,
  },
  statCard: (color) => ({
    background: '#fff',
    borderRadius: 16,
    padding: '20px 22px',
    borderTop: `4px solid ${color}`,
    boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
  }),
  statNumber: (color) => ({
    fontSize: 30,
    fontWeight: 800,
    color,
    letterSpacing: '-0.5px',
  }),
  statLabel: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 4,
    fontWeight: 500,
  },
  gridTwo: {
    display: 'grid',
    gridTemplateColumns: '1.2fr 1fr',
    gap: 20,
    marginBottom: 24,
  },
  card: {
    background: '#fff',
    borderRadius: 16,
    padding: '22px 24px',
    boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 700,
    color: '#1e293b',
    marginBottom: 16,
  },
  emptyText: {
    color: '#94a3b8',
    fontSize: 14,
  },
  courseRow: (color) => ({
    borderLeft: `4px solid ${color}`,
    paddingLeft: 12,
  }),
  courseTitle: {
    fontSize: 13,
    fontWeight: 700,
    color: '#1e293b',
    marginBottom: 3,
  },
  courseInstructor: {
    fontSize: 12,
    color: '#64748b',
    marginBottom: 8,
  },
  progressTrack: {
    height: 7,
    background: '#e2e8f0',
    borderRadius: 99,
    overflow: 'hidden',
  },
  progressFill: (pct, color) => ({
    height: '100%',
    width: `${pct}%`,
    background: color,
    borderRadius: 99,
    transition: 'width 1s ease',
  }),
  progressLabel: {
    fontSize: 11,
    color: '#94a3b8',
    textAlign: 'right',
    marginTop: 4,
  },
  aiCard: {
    background: 'linear-gradient(135deg, #1e3a5f 0%, #6366f1 100%)',
    borderRadius: 16,
    padding: '22px 24px',
  },
  insightRow: {
    display: 'flex',
    gap: 12,
    paddingBottom: 12,
    marginBottom: 12,
    borderBottom: '1px solid rgba(255,255,255,0.12)',
    alignItems: 'flex-start',
  },
  insightBadge: (type) => ({
    display: 'inline-block',
    padding: '2px 10px',
    borderRadius: 99,
    fontSize: 11,
    fontWeight: 600,
    background:
      type === 'strength' ? '#d1fae5' :
      type === 'alert'    ? '#fee2e2' :
      type === 'praise'   ? '#ede9fe' : '#dbeafe',
    color:
      type === 'strength' ? '#065f46' :
      type === 'alert'    ? '#991b1b' :
      type === 'praise'   ? '#5b21b6' : '#1d4ed8',
  }),
  suggestionRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '10px 0',
    borderBottom: '1px solid #f1f5f9',
  },
  overallCard: {
    background: 'linear-gradient(135deg, #1e3a5f, #2563eb)',
    borderRadius: 16,
    padding: '22px 26px',
    boxShadow: '0 4px 20px rgba(37,99,235,0.25)',
  },
};
