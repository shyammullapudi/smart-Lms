// routes/courseRoutes.js
const express = require('express');
const Course  = require('../models/Course');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// ── GET /api/courses ───────────────────────────────────────
// Public: Get all courses with optional search/filter/pagination
router.get('/', async (req, res) => {
  try {
    const { category, search, page = 1, limit = 12 } = req.query;

    const filter = {};
    if (category) filter.category = category;
    if (search)   filter.title = { $regex: search, $options: 'i' };

    const courses = await Course.find(filter)
      .populate('trainer', 'name avatar')
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ createdAt: -1 });

    const total = await Course.countDocuments(filter);

    res.json({
      courses,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/courses/:id ───────────────────────────────────
// Public: Get single course by ID
router.get('/:id', async (req, res) => {
  try {
    const course = await Course.findById(req.params.id).populate('trainer', 'name avatar');
    if (!course) {
      return res.status(404).json({ error: 'Course not found.' });
    }
    res.json(course);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── POST /api/courses ──────────────────────────────────────
// Protected: Only trainer or admin can create a course
router.post('/', protect, authorize('trainer', 'admin'), async (req, res) => {
  try {
    const course = await Course.create({
      ...req.body,
      trainer: req.user.id,
    });
    res.status(201).json({ message: 'Course created successfully!', course });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── PUT /api/courses/:id ───────────────────────────────────
// Protected: Update course (trainer/admin only)
router.put('/:id', protect, authorize('trainer', 'admin'), async (req, res) => {
  try {
    const course = await Course.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!course) return res.status(404).json({ error: 'Course not found.' });
    res.json({ message: 'Course updated!', course });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── DELETE /api/courses/:id ────────────────────────────────
// Protected: Admin only
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    await Course.findByIdAndDelete(req.params.id);
    res.json({ message: 'Course deleted successfully.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
