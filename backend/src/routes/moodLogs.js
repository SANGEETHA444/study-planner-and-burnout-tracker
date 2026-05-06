const express = require('express');
const router = express.Router();
const moodLogController = require('../controllers/moodLogController');
const auth = require('../middleware/auth');
const { validateMoodLog } = require('../utils/validation');

// All routes are protected
router.use(auth);

// Mood log routes
router.get('/', moodLogController.getMoodLogs);
router.get('/today', moodLogController.getTodayMood);
router.get('/analytics', moodLogController.getMoodAnalytics);
router.post('/', validateMoodLog, moodLogController.createMoodLog);

module.exports = router;
