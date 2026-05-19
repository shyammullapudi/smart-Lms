// ============================================================
//  SmartLMS - AI Powered Learning Management System
//  Backend Entry Point
//  Developer: Parul University Final Year Project
// ============================================================

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

// ── Middleware ─────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ── Database Connection ────────────────────────────────────
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB Connected Successfully'))
  .catch((err) => console.error('❌ MongoDB Connection Failed:', err.message));

// ── Routes ─────────────────────────────────────────────────
app.use('/api/auth',    require('./routes/authRoutes'));
app.use('/api/courses', require('./routes/courseRoutes'));
app.use('/api/enroll',  require('./routes/enrollmentRoutes'));
app.use('/api/quizzes', require('./routes/quizRoutes'));
app.use('/api/admin',   require('./routes/adminRoutes'));
app.use('/api/ai',      require('./routes/aiRoutes'));

// ── Root Health Check ──────────────────────────────────────
app.get('/', (req, res) => {
  res.json({ message: '🎓 SmartLMS API is running!', version: '1.0.0' });
});

// ── Start Server ───────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 SmartLMS Server running on http://localhost:${PORT}`);
});
