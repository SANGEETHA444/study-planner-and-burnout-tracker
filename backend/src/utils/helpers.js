const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Hash password
const hashPassword = async (password) => {
  const saltRounds = 12;
  return await bcrypt.hash(password, saltRounds);
};

// Compare password
const comparePassword = async (password, hashedPassword) => {
  return await bcrypt.compare(password, hashedPassword);
};

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// Format date for database
const formatDate = (date) => {
  return new Date(date).toISOString();
};

// Get start and end of day
const getDayRange = (date = new Date()) => {
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);
  
  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);
  
  return { startOfDay, endOfDay };
};

// Get start and end of week
const getWeekRange = (date = new Date()) => {
  const startOfWeek = new Date(date);
  const day = startOfWeek.getDay();
  const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1); // Adjust when day is Sunday
  startOfWeek.setDate(diff);
  startOfWeek.setHours(0, 0, 0, 0);
  
  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(startOfWeek.getDate() + 6);
  endOfWeek.setHours(23, 59, 59, 999);
  
  return { startOfWeek, endOfWeek };
};

// Get start and end of month
const getMonthRange = (date = new Date()) => {
  const startOfMonth = new Date(date.getFullYear(), date.getMonth(), 1);
  startOfMonth.setHours(0, 0, 0, 0);
  
  const endOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0);
  endOfMonth.setHours(23, 59, 59, 999);
  
  return { startOfMonth, endOfMonth };
};

// Calculate percentage
const calculatePercentage = (achieved, target) => {
  if (target === 0) return 0;
  return Math.min(Math.round((achieved / target) * 100), 100);
};

// Calculate study streak
const calculateStudyStreak = async (userId, prisma) => {
  const today = new Date();
  let streak = 0;
  let currentDate = new Date(today);
  
  while (true) {
    const { startOfDay, endOfDay } = getDayRange(currentDate);
    
    const studyLog = await prisma.studyLog.findFirst({
      where: {
        userId,
        date: {
          gte: startOfDay,
          lte: endOfDay
        }
      }
    });
    
    if (studyLog) {
      streak++;
      currentDate.setDate(currentDate.getDate() - 1);
    } else {
      break;
    }
  }
  
  return streak;
};

// Calculate burnout score
const calculateBurnoutScore = (data) => {
  let score = 0;
  const reasons = [];
  const suggestions = [];
  
  // Stress level check
  if (data.stressLevel >= 8) {
    score += 20;
    reasons.push('High stress level detected');
    suggestions.push('Practice stress management techniques');
  }
  
  // Sleep check
  if (data.sleepHours < 6) {
    score += 20;
    reasons.push('Insufficient sleep');
    suggestions.push('Aim for 7-9 hours of sleep');
  }
  
  // Study hours check
  if (data.studyHours > 8) {
    score += 15;
    reasons.push('Excessive study hours');
    suggestions.push('Reduce daily study time to 6-8 hours');
  }
  
  // Pending tasks check
  if (data.pendingTasks > 5) {
    score += 15;
    reasons.push('Too many pending tasks');
    suggestions.push('Focus on completing high-priority tasks first');
  }
  
  // Motivation check
  if (data.motivationLevel < 4) {
    score += 10;
    reasons.push('Low motivation');
    suggestions.push('Take breaks and engage in enjoyable activities');
  }
  
  // Energy check
  if (data.energyLevel < 4) {
    score += 10;
    reasons.push('Low energy levels');
    suggestions.push('Ensure proper nutrition and rest');
  }
  
  // Breaks check
  if (data.breaksTaken < 2) {
    score += 5;
    reasons.push('Insufficient breaks');
    suggestions.push('Take regular breaks every 45-60 minutes');
  }
  
  // Study streak check
  if (data.studyStreak > 10) {
    score += 5;
    reasons.push('Long study streak without rest days');
    suggestions.push('Consider taking a rest day');
  }
  
  // Determine burnout level
  let level = 'LOW';
  if (score >= 61) {
    level = 'HIGH';
  } else if (score >= 31) {
    level = 'MODERATE';
  }
  
  return {
    score: Math.min(score, 100),
    level,
    reasons,
    suggestions
  };
};

// Get burnout level color
const getBurnoutLevelColor = (level) => {
  switch (level) {
    case 'LOW':
      return '#10b981'; // green
    case 'MODERATE':
      return '#f59e0b'; // amber
    case 'HIGH':
      return '#ef4444'; // red
    default:
      return '#6b7280'; // gray
  }
};

// Format duration from minutes to readable format
const formatDuration = (minutes) => {
  if (minutes < 60) {
    return `${minutes}m`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
};

// Generate random color
const generateColor = () => {
  const colors = [
    '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6',
    '#ec4899', '#14b8a6', '#f97316', '#06b6d4', '#84cc16'
  ];
  return colors[Math.floor(Math.random() * colors.length)];
};

// Validate email format
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Sanitize input
const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  return input.trim().replace(/[<>]/g, '');
};

module.exports = {
  hashPassword,
  comparePassword,
  generateToken,
  formatDate,
  getDayRange,
  getWeekRange,
  getMonthRange,
  calculatePercentage,
  calculateStudyStreak,
  calculateBurnoutScore,
  getBurnoutLevelColor,
  formatDuration,
  generateColor,
  isValidEmail,
  sanitizeInput
};
