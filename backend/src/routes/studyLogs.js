const express = require('express');
const router = express.Router();
const studyLogController = require('../controllers/studyLogController');
const auth = require('../middleware/auth');
const { validateStudyLog } = require('../utils/validation');

// All routes are protected
router.use(auth);

// Study log routes
router.get('/', studyLogController.getStudyLogs);
router.get('/analytics', studyLogController.getStudyAnalytics);
router.get('/today', studyLogController.getTodayStudyHours);
router.post('/', validateStudyLog, studyLogController.createStudyLog);
router.put('/:id', validateStudyLog, studyLogController.updateStudyLog);
router.delete('/:id', studyLogController.deleteStudyLog);

module.exports = router;
