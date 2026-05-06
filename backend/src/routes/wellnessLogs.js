const express = require('express');
const router = express.Router();
const wellnessLogController = require('../controllers/wellnessLogController');
const auth = require('../middleware/auth');
const { validateWellnessLog } = require('../utils/validation');

// All routes are protected
router.use(auth);

// Wellness log routes
router.get('/', wellnessLogController.getWellnessLogs);
router.get('/today', wellnessLogController.getTodayWellness);
router.get('/analytics', wellnessLogController.getWellnessAnalytics);
router.post('/', validateWellnessLog, wellnessLogController.createWellnessLog);

module.exports = router;
