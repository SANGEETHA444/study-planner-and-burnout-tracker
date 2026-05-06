const express = require('express');
const router = express.Router();
const focusSessionController = require('../controllers/focusSessionController');
const auth = require('../middleware/auth');

// All routes are protected
router.use(auth);

// Focus session routes
router.get('/', focusSessionController.getFocusSessions);
router.get('/analytics', focusSessionController.getFocusSessionAnalytics);
router.get('/today', focusSessionController.getTodayFocusSessions);
router.post('/', focusSessionController.createFocusSession);

module.exports = router;
