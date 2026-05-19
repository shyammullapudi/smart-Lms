// models/Course.js
const mongoose = require('mongoose');

const lessonSchema = new mongoose.Schema({
  title:    { type: String, required: true },
  videoUrl: { type: String },
  duration: { type: Number }, // in minutes
  order:    { type: Number },
});

const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Course title is required'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    trainer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    category: {
      type: String,
      enum: ['Web Development', 'Machine Learning', 'Database', 'DevOps', 'Mobile', 'Other'],
      default: 'Other',
    },
    price: {
      type: Number,
      default: 0,
    },
    thumbnail: {
      type: String,
      default: '',
    },
    lessons: [lessonSchema],
    enrolledCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Course', courseSchema);
