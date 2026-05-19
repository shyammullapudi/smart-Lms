// routes/quizRoutes.js
const express     = require('express');
const Quiz        = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// ── POST /api/quizzes ──────────────────────────────────────
// Trainer/Admin creates a quiz for a course
router.post('/', protect, authorize('trainer', 'admin'), async (req, res) => {
  try {
    const quiz = await Quiz.create({
      ...req.body,
      createdBy: req.user.id,
    });
    res.status(201).json({ message: 'Quiz created!', quiz });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/quizzes/:quizId ───────────────────────────────
// Get a quiz by ID (student takes the quiz)
router.get('/:quizId', protect, async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.quizId).populate('course', 'title');
    if (!quiz) return res.status(404).json({ error: 'Quiz not found.' });

    // Hide correct answers before sending to student
    const safeQuiz = {
      _id:       quiz._id,
      title:     quiz.title,
      course:    quiz.course,
      questions: quiz.questions.map((q) => ({
        _id:      q._id,
        question: q.question,
        options:  q.options,
        // correct is NOT sent to frontend
      })),
    };

    res.json(safeQuiz);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── POST /api/quizzes/:quizId/submit ──────────────────────
// Student submits quiz answers
router.post('/:quizId/submit', protect, async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.quizId);
    if (!quiz) return res.status(404).json({ error: 'Quiz not found.' });

    const { answers } = req.body; // array of selected option indexes

    // Calculate score
    let correctCount = 0;
    quiz.questions.forEach((q, i) => {
      if (answers[i] === q.correct) correctCount++;
    });

    const scorePercent = Math.round((correctCount / quiz.questions.length) * 100);

    // Save attempt
    const attempt = await QuizAttempt.create({
      student: req.user.id,
      quiz:    req.params.quizId,
      score:   scorePercent,
      answers,
    });

    res.json({
      message: 'Quiz submitted!',
      score:   scorePercent,
      correct: correctCount,
      total:   quiz.questions.length,
      attempt,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
