// routes/enrollmentRoutes.js
const express    = require('express');
const Enrollment = require('../models/Enrollment');
const Course     = require('../models/Course');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// ── POST /api/enroll/:courseId ─────────────────────────────
// Student enrolls in a course
router.post('/:courseId', protect, authorize('student'), async (req, res) => {
  try {
    const { courseId } = req.params;

    // Check if already enrolled
    const alreadyEnrolled = await Enrollment.findOne({
      student: req.user.id,
      course:  courseId,
    });
    if (alreadyEnrolled) {
      return res.status(400).json({ error: 'You are already enrolled in this course.' });
    }

    // Check course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ error: 'Course not found.' });
    }

    // Create enrollment
    const enrollment = await Enrollment.create({
      student: req.user.id,
      course:  courseId,
    });

    // Increment enrolled count in course
    await Course.findByIdAndUpdate(courseId, { $inc: { enrolledCount: 1 } });

    res.status(201).json({ message: 'Enrolled successfully! Happy Learning 🎉', enrollment });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/enroll/my-courses ────────────────────────────
// Get all courses the logged-in student is enrolled in
router.get('/my-courses', protect, async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ student: req.user.id }).populate({
      path: 'course',
      populate: { path: 'trainer', select: 'name' },
    });
    res.json(enrollments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── PATCH /api/enroll/progress/:enrollmentId ──────────────
// Update progress when student completes a lesson
router.patch('/progress/:enrollmentId', protect, async (req, res) => {
  try {
    const { lessonId, totalLessons } = req.body;
    const enrollment = await Enrollment.findById(req.params.enrollmentId);

    if (!enrollment) {
      return res.status(404).json({ error: 'Enrollment not found.' });
    }

    // Add lesson to completedLessons if not already there
    if (!enrollment.completedLessons.includes(lessonId)) {
      enrollment.completedLessons.push(lessonId);
    }

    // Recalculate progress percentage
    enrollment.progress = Math.round(
      (enrollment.completedLessons.length / totalLessons) * 100
    );

    // Mark course as completed if 100%
    if (enrollment.progress === 100) {
      enrollment.completedAt = new Date();
    }

    await enrollment.save();

    res.json({
      message:   'Progress updated!',
      progress:  enrollment.progress,
      completed: enrollment.completedLessons.length,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
