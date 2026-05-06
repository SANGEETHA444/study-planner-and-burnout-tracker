const { body, validationResult } = require('express-validator');

// Handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      status: 'error',
      message: 'Validation failed',
      errors: errors.array()
    });
  }
  next();
};

// User registration validation
const validateRegister = [
  body('fullName')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Full name must be between 2 and 50 characters'),
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  body('course')
    .trim()
    .notEmpty()
    .withMessage('Course is required'),
  body('department')
    .trim()
    .notEmpty()
    .withMessage('Department is required'),
  body('yearSemester')
    .trim()
    .notEmpty()
    .withMessage('Year/Semester is required'),
  body('preferredStudyHours')
    .isInt({ min: 1, max: 24 })
    .withMessage('Preferred study hours must be between 1 and 24'),
  body('sleepGoal')
    .isInt({ min: 1, max: 24 })
    .withMessage('Sleep goal must be between 1 and 24'),
  body('dailyStudyGoal')
    .isFloat({ min: 0.5, max: 24 })
    .withMessage('Daily study goal must be between 0.5 and 24 hours'),
  handleValidationErrors
];

// User login validation
const validateLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  handleValidationErrors
];

// Subject validation
const validateSubject = [
  body('subjectName')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Subject name must be between 2 and 100 characters'),
  body('subjectCode')
    .optional()
    .trim()
    .isLength({ max: 20 })
    .withMessage('Subject code must be less than 20 characters'),
  body('examDate')
    .optional()
    .isISO8601()
    .withMessage('Please provide a valid exam date'),
  handleValidationErrors
];

// Task validation
const validateTask = [
  body('title')
    .trim()
    .isLength({ min: 2, max: 200 })
    .withMessage('Task title must be between 2 and 200 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description must be less than 1000 characters'),
  body('dueDate')
    .isISO8601()
    .withMessage('Please provide a valid due date'),
  body('priority')
    .isIn(['LOW', 'MEDIUM', 'HIGH'])
    .withMessage('Priority must be LOW, MEDIUM, or HIGH'),
  body('category')
    .isIn(['ASSIGNMENT', 'REVISION', 'CODING_PRACTICE', 'MOCK_TEST', 'READING', 'EXAM_PREP'])
    .withMessage('Invalid task category'),
  handleValidationErrors
];

// Goal validation
const validateGoal = [
  body('title')
    .trim()
    .isLength({ min: 2, max: 200 })
    .withMessage('Goal title must be between 2 and 200 characters'),
  body('targetValue')
    .isFloat({ min: 0 })
    .withMessage('Target value must be a positive number'),
  body('type')
    .isIn(['DAILY', 'WEEKLY', 'MONTHLY', 'EXAM'])
    .withMessage('Goal type must be DAILY, WEEKLY, MONTHLY, or EXAM'),
  body('deadline')
    .isISO8601()
    .withMessage('Please provide a valid deadline'),
  handleValidationErrors
];

// Mood log validation
const validateMoodLog = [
  body('mood')
    .isIn(['HAPPY', 'NEUTRAL', 'SAD', 'STRESSED', 'TIRED'])
    .withMessage('Invalid mood value'),
  body('stressLevel')
    .isInt({ min: 1, max: 10 })
    .withMessage('Stress level must be between 1 and 10'),
  body('motivationLevel')
    .isInt({ min: 1, max: 10 })
    .withMessage('Motivation level must be between 1 and 10'),
  body('energyLevel')
    .isInt({ min: 1, max: 10 })
    .withMessage('Energy level must be between 1 and 10'),
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Notes must be less than 500 characters'),
  handleValidationErrors
];

// Wellness log validation
const validateWellnessLog = [
  body('sleepHours')
    .isFloat({ min: 0, max: 24 })
    .withMessage('Sleep hours must be between 0 and 24'),
  body('waterIntake')
    .isInt({ min: 0, max: 50 })
    .withMessage('Water intake must be between 0 and 50 glasses'),
  body('breaksTaken')
    .isInt({ min: 0, max: 50 })
    .withMessage('Breaks taken must be between 0 and 50'),
  body('exerciseDone')
    .isBoolean()
    .withMessage('Exercise done must be true or false'),
  body('meditationDone')
    .isBoolean()
    .withMessage('Meditation done must be true or false'),
  handleValidationErrors
];

// Study log validation
const validateStudyLog = [
  body('subjectId')
    .notEmpty()
    .withMessage('Subject ID is required'),
  body('topicId')
    .optional()
    .notEmpty()
    .withMessage('Topic ID cannot be empty if provided'),
  body('date')
    .isISO8601()
    .withMessage('Please provide a valid date'),
  body('hoursStudied')
    .isFloat({ min: 0.1, max: 24 })
    .withMessage('Hours studied must be between 0.1 and 24'),
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Notes must be less than 500 characters'),
  handleValidationErrors
];

// Exam validation
const validateExam = [
  body('examName')
    .trim()
    .isLength({ min: 2, max: 200 })
    .withMessage('Exam name must be between 2 and 200 characters'),
  body('examDate')
    .isISO8601()
    .withMessage('Please provide a valid exam date'),
  body('importance')
    .isIn(['LOW', 'MEDIUM', 'HIGH'])
    .withMessage('Importance must be LOW, MEDIUM, or HIGH'),
  handleValidationErrors
];

// Resource validation
const validateResource = [
  body('title')
    .trim()
    .isLength({ min: 2, max: 200 })
    .withMessage('Resource title must be between 2 and 200 characters'),
  body('type')
    .isIn(['PDF', 'LINK', 'NOTE', 'VIDEO'])
    .withMessage('Type must be PDF, LINK, NOTE, or VIDEO'),
  body('contentOrUrl')
    .trim()
    .notEmpty()
    .withMessage('Content or URL is required'),
  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array'),
  handleValidationErrors
];

module.exports = {
  validateRegister,
  validateLogin,
  validateSubject,
  validateTask,
  validateGoal,
  validateMoodLog,
  validateWellnessLog,
  validateStudyLog,
  validateExam,
  validateResource
};
