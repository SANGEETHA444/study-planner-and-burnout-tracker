const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();

// Security middleware
app.use(helmet());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', limiter);

// CORS configuration
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/user');
const subjectRoutes = require('./routes/subjects');
const taskRoutes = require('./routes/tasks');
const goalRoutes = require('./routes/goals');
const focusSessionRoutes = require('./routes/focusSessions');
const studyLogRoutes = require('./routes/studyLogs');
const moodLogRoutes = require('./routes/moodLogs');
const wellnessLogRoutes = require('./routes/wellnessLogs');
const burnoutRoutes = require('./routes/burnout');
const examRoutes = require('./routes/exams');
const resourceRoutes = require('./routes/resources');
const habitRoutes = require('./routes/habits');
const journalRoutes = require('./routes/journal');
const reminderRoutes = require('./routes/reminders');
const achievementRoutes = require('./routes/achievements');
const studyPlanRoutes = require('./routes/studyPlans');
const analyticsRoutes = require('./routes/analytics');

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/subjects', subjectRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/goals', goalRoutes);
app.use('/api/focus-sessions', focusSessionRoutes);
app.use('/api/study-logs', studyLogRoutes);
app.use('/api/mood-logs', moodLogRoutes);
app.use('/api/wellness-logs', wellnessLogRoutes);
app.use('/api/burnout', burnoutRoutes);
app.use('/api/exams', examRoutes);
app.use('/api/resources', resourceRoutes);
app.use('/api/habits', habitRoutes);
app.use('/api/journal', journalRoutes);
app.use('/api/reminders', reminderRoutes);
app.use('/api/achievements', achievementRoutes);
app.use('/api/study-plans', studyPlanRoutes);
app.use('/api/analytics', analyticsRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Smart Study Planner API is running',
    timestamp: new Date().toISOString()
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    status: 'error',
    message: 'Route not found'
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.statusCode || 500).json({
    status: 'error',
    message: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

module.exports = app;
