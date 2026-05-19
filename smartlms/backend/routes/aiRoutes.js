// routes/aiRoutes.js
const express    = require('express');
const Enrollment = require('../models/Enrollment');
const Course     = require('../models/Course');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// ── GET /api/ai/recommendations ───────────────────────────
// Rule-based AI: personalized insights for the logged-in student
router.get('/recommendations', protect, async (req, res) => {
  try {
    // Get student's enrollments with course info
    const enrollments = await Enrollment.find({ student: req.user.id }).populate(
      'course',
      'category title'
    );

    if (enrollments.length === 0) {
      return res.json({
        insights:    [],
        suggestions: [],
        avgProgress: 0,
        message:     'Enroll in courses to get personalized AI recommendations!',
      });
    }

    // Compute stats
    const categories  = [...new Set(enrollments.map((e) => e.course?.category).filter(Boolean))];
    const avgProgress = enrollments.reduce((sum, e) => sum + e.progress, 0) / enrollments.length;
    const weakCourses = enrollments.filter((e) => e.progress < 40);
    const strongCourses = enrollments.filter((e) => e.progress >= 75);

    // Generate rule-based insights
    const insights = [];

    if (weakCourses.length > 0) {
      insights.push({
        type:    'alert',
        message: `You need to review "${weakCourses[0].course?.title}" — only ${weakCourses[0].progress}% done.`,
      });
    }

    if (strongCourses.length > 0) {
      insights.push({
        type:    'strength',
        message: `Great job! You are doing really well in "${strongCourses[0].course?.title}" 💪`,
      });
    }

    if (avgProgress > 60) {
      insights.push({
        type:    'praise',
        message: `You are above average at ${avgProgress.toFixed(0)}% progress. Keep it up! 🔥`,
      });
    } else {
      insights.push({
        type:    'tip',
        message: `Try to study at least 30 minutes daily to improve your overall progress.`,
      });
    }

    // Suggest courses in the same categories the student likes but not yet enrolled
    const enrolledCourseIds = enrollments.map((e) => e.course?._id);
    const suggestions = await Course.find({
      category: { $in: categories },
      _id:      { $nin: enrolledCourseIds },
    })
      .limit(3)
      .select('title category thumbnail enrolledCount');

    res.json({
      insights,
      suggestions,
      avgProgress: avgProgress.toFixed(1),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
