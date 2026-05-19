// routes/adminRoutes.js
const express    = require('express');
const User       = require('../models/User');
const Course     = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// ── GET /api/admin/stats ───────────────────────────────────
// Admin dashboard overview stats
router.get('/stats', protect, authorize('admin'), async (req, res) => {
  try {
    const [totalStudents, totalTrainers, totalCourses, totalEnrollments, progressData] =
      await Promise.all([
        User.countDocuments({ role: 'student' }),
        User.countDocuments({ role: 'trainer' }),
        Course.countDocuments(),
        Enrollment.countDocuments(),
        Enrollment.aggregate([
          { $group: { _id: null, avgProgress: { $avg: '$progress' } } },
        ]),
      ]);

    res.json({
      totalStudents,
      totalTrainers,
      totalCourses,
      totalEnrollments,
      avgProgress: progressData[0]?.avgProgress?.toFixed(1) || 0,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/admin/users ───────────────────────────────────
// Admin: Get all users
router.get('/users', protect, authorize('admin'), async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
