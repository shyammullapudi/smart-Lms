// src/pages/QuizPage.js
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import API from '../api/api';

export default function QuizPage() {
  const { id }                        = useParams();
  const navigate                      = useNavigate();
  const [quiz, setQuiz]               = useState(null);
  const [answers, setAnswers]         = useState([]);
  const [result, setResult]           = useState(null);
  const [loading, setLoading]         = useState(true);
  const [submitting, setSubmitting]   = useState(false);

  useEffect(() => {
    // "demo" is a placeholder — in real use, quiz ID comes from course page
    if (id === 'demo') {
      // Show a local demo quiz when no real quiz ID is passed
      setQuiz({
        _id: 'demo',
        title: '🧪 Sample Quiz – Web Development Basics',
        questions: [
          {
            _id: 'q1',
            question: 'What does HTML stand for?',
            options: [
              'HyperText Markup Language',
              'High Tech Modern Language',
              'HyperTransfer Markup Logic',
              'Home Tool Markup Language',
            ],
          },
          {
            _id: 'q2',
            question: 'Which of the following is used to style web pages?',
            options: ['Python', 'Java', 'CSS', 'SQL'],
          },
          {
            _id: 'q3',
            question: 'What does API stand for?',
            options: [
              'Application Programming Interface',
              'Advanced Processing Input',
              'Automatic Program Integrator',
              'Applied Procedural Interface',
            ],
          },
          {
            _id: 'q4',
            question: 'Which database does this project use?',
            options: ['MySQL', 'PostgreSQL', 'MongoDB', 'SQLite'],
          },
        ],
      });
      setAnswers(new Array(4).fill(null));
      setLoading(false);
      return;
    }

    fetchQuiz();
  }, [id]);

  const fetchQuiz = async () => {
    try {
      const res = await API.get(`/quizzes/${id}`);
      setQuiz(res.data);
      setAnswers(new Array(res.data.questions.length).fill(null));
    } catch (err) {
      console.error('Quiz fetch error:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const selectAnswer = (qIndex, optionIndex) => {
    const updated = [...answers];
    updated[qIndex] = optionIndex;
    setAnswers(updated);
  };

  const handleSubmit = async () => {
    // Check all questions answered
    if (answers.includes(null)) {
      alert('Please answer all questions before submitting!');
      return;
    }

    setSubmitting(true);
    try {
      if (id === 'demo') {
        // For demo quiz: correct answers are [0, 2, 0, 2]
        const correctAnswers = [0, 2, 0, 2];
        const correct = answers.filter((a, i) => a === correctAnswers[i]).length;
        const score   = Math.round((correct / answers.length) * 100);
        setResult({ score, correct, total: answers.length });
      } else {
        const res = await API.post(`/quizzes/${id}/submit`, { answers });
        setResult(res.data);
      }
    } catch (err) {
      console.error('Submit error:', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return '#16a34a';
    if (score >= 50) return '#f59e0b';
    return '#dc2626';
  };

  return (
    <div style={styles.layout}>
      <Sidebar />

      <main style={styles.main}>
        {loading ? (
          <div style={styles.loader}>Loading quiz...</div>
        ) : !quiz ? (
          <div style={styles.loader}>Quiz not found.</div>
        ) : result ? (
          /* ── Result Screen ── */
          <div style={styles.resultCard}>
            <div style={{ fontSize: 60, marginBottom: 16 }}>
              {result.score >= 80 ? '🏆' : result.score >= 50 ? '📝' : '😅'}
            </div>
            <h2 style={styles.resultTitle}>Quiz Completed!</h2>
            <div style={{ ...styles.scoreCircle, borderColor: getScoreColor(result.score) }}>
              <span style={{ fontSize: 36, fontWeight: 800, color: getScoreColor(result.score) }}>
                {result.score}%
              </span>
              <span style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>
                {result.correct}/{result.total} correct
              </span>
            </div>
            <p style={styles.resultMsg}>
              {result.score >= 80
                ? '🎉 Excellent work! You have mastered this topic!'
                : result.score >= 50
                ? '👍 Good effort! Review the topics and try again.'
                : '📖 Please review the course material and try again.'}
            </p>
            <div style={styles.resultBtns}>
              <button onClick={() => { setResult(null); setAnswers(new Array(quiz.questions.length).fill(null)); }} style={styles.retryBtn}>
                🔄 Retry Quiz
              </button>
              <button onClick={() => navigate('/dashboard')} style={styles.dashBtn}>
                🏠 Back to Dashboard
              </button>
            </div>
          </div>
        ) : (
          /* ── Quiz Questions ── */
          <div style={styles.quizContainer}>
            <div style={styles.quizHeader}>
              <h2 style={styles.quizTitle}>{quiz.title}</h2>
              <span style={styles.questionCount}>
                {quiz.questions.length} Questions
              </span>
            </div>

            {/* Progress */}
            <div style={styles.quizProgress}>
              <div style={{ fontSize: 13, color: '#64748b', marginBottom: 6 }}>
                Answered: {answers.filter((a) => a !== null).length} / {quiz.questions.length}
              </div>
              <div style={styles.progressTrack}>
                <div
                  style={{
                    height: '100%',
                    width: `${(answers.filter((a) => a !== null).length / quiz.questions.length) * 100}%`,
                    background: '#6366f1',
                    borderRadius: 99,
                    transition: 'width 0.3s',
                  }}
                />
              </div>
            </div>

            {/* Questions */}
            {quiz.questions.map((q, qIndex) => (
              <div key={q._id} style={styles.questionCard}>
                <div style={styles.questionNumber}>Q{qIndex + 1}</div>
                <div style={styles.questionText}>{q.question}</div>
                <div style={styles.optionsList}>
                  {q.options.map((option, optIndex) => (
                    <div
                      key={optIndex}
                      onClick={() => selectAnswer(qIndex, optIndex)}
                      style={styles.option(answers[qIndex] === optIndex)}
                    >
                      <div style={styles.optionRadio(answers[qIndex] === optIndex)}>
                        {answers[qIndex] === optIndex && (
                          <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#6366f1' }} />
                        )}
                      </div>
                      <span style={{ fontSize: 14 }}>{option}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            {/* Submit Button */}
            <button
              onClick={handleSubmit}
              disabled={submitting || answers.includes(null)}
              style={styles.submitBtn(answers.includes(null))}
            >
              {submitting ? 'Submitting...' : '✅ Submit Quiz'}
            </button>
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
  loader: {
    textAlign: 'center',
    color: '#64748b',
    fontSize: 15,
    marginTop: 80,
  },
  quizContainer: {
    maxWidth: 700,
    margin: '0 auto',
  },
  quizHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  quizTitle: {
    fontSize: 22,
    fontWeight: 800,
    color: '#1e293b',
    letterSpacing: '-0.3px',
  },
  questionCount: {
    background: '#6366f1',
    color: '#fff',
    padding: '5px 14px',
    borderRadius: 99,
    fontSize: 13,
    fontWeight: 600,
  },
  quizProgress: {
    background: '#fff',
    borderRadius: 12,
    padding: '14px 18px',
    marginBottom: 20,
    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
  },
  progressTrack: {
    height: 8,
    background: '#e2e8f0',
    borderRadius: 99,
    overflow: 'hidden',
  },
  questionCard: {
    background: '#fff',
    borderRadius: 16,
    padding: '22px 24px',
    marginBottom: 16,
    boxShadow: '0 2px 10px rgba(0,0,0,0.06)',
  },
  questionNumber: {
    display: 'inline-block',
    background: '#6366f1',
    color: '#fff',
    fontSize: 11,
    fontWeight: 700,
    padding: '3px 10px',
    borderRadius: 6,
    marginBottom: 10,
    letterSpacing: '0.5px',
  },
  questionText: {
    fontSize: 16,
    fontWeight: 600,
    color: '#1e293b',
    marginBottom: 16,
    lineHeight: 1.5,
  },
  optionsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
  },
  option: (selected) => ({
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '12px 16px',
    borderRadius: 10,
    border: `2px solid ${selected ? '#6366f1' : '#e2e8f0'}`,
    background: selected ? '#eef2ff' : '#fafafa',
    cursor: 'pointer',
    transition: 'all 0.15s',
  }),
  optionRadio: (selected) => ({
    width: 20,
    height: 20,
    borderRadius: '50%',
    border: `2px solid ${selected ? '#6366f1' : '#cbd5e1'}`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    transition: 'all 0.15s',
  }),
  submitBtn: (disabled) => ({
    width: '100%',
    padding: '15px',
    borderRadius: 12,
    border: 'none',
    background: disabled ? '#cbd5e1' : 'linear-gradient(135deg, #6366f1, #4f46e5)',
    color: '#fff',
    fontSize: 16,
    fontWeight: 700,
    cursor: disabled ? 'not-allowed' : 'pointer',
    marginTop: 8,
    transition: 'opacity 0.2s',
  }),
  // Result screen
  resultCard: {
    maxWidth: 480,
    margin: '60px auto 0',
    background: '#fff',
    borderRadius: 20,
    padding: '48px 36px',
    boxShadow: '0 8px 30px rgba(0,0,0,0.1)',
    textAlign: 'center',
  },
  resultTitle: {
    fontSize: 24,
    fontWeight: 800,
    color: '#1e293b',
    marginBottom: 24,
  },
  scoreCircle: {
    width: 140,
    height: 140,
    borderRadius: '50%',
    border: '5px solid',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 24px',
  },
  resultMsg: {
    color: '#475569',
    fontSize: 15,
    lineHeight: 1.6,
    marginBottom: 28,
  },
  resultBtns: {
    display: 'flex',
    gap: 12,
    justifyContent: 'center',
  },
  retryBtn: {
    padding: '11px 22px',
    borderRadius: 10,
    border: '2px solid #6366f1',
    background: '#fff',
    color: '#6366f1',
    fontSize: 14,
    fontWeight: 600,
    cursor: 'pointer',
  },
  dashBtn: {
    padding: '11px 22px',
    borderRadius: 10,
    border: 'none',
    background: '#6366f1',
    color: '#fff',
    fontSize: 14,
    fontWeight: 600,
    cursor: 'pointer',
  },
};
