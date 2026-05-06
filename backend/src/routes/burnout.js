const express = require('express');
const router = express.Router();
const burnoutController = require('../controllers/burnoutController');
const auth = require('../middleware/auth');

// All routes are protected
router.use(auth);

// Burnout routes
router.post('/calculate', burnoutController.calculateBurnout);
router.get('/history', burnoutController.getBurnoutHistory);
router.get('/current', burnoutController.getCurrentBurnoutStatus);
router.get('/analytics', burnoutController.getBurnoutAnalytics);
router.get('/recovery', burnoutController.getRecoverySuggestions);

module.exports = router;
