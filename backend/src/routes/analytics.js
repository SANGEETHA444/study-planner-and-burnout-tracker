const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const auth = require('../middleware/auth');

// All routes are protected
router.use(auth);

// Analytics routes
router.get('/dashboard', analyticsController.getDashboardAnalytics);
router.get('/study-hours', analyticsController.getStudyHoursChart);
router.get('/subject-progress', analyticsController.getSubjectProgressChart);
router.get('/task-completion', analyticsController.getTaskCompletionChart);
router.get('/burnout-trend', analyticsController.getBurnoutTrendChart);

module.exports = router;
