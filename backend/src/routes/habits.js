const express = require('express');
const router = express.Router();
const habitController = require('../controllers/habitController');
const auth = require('../middleware/auth');

// All routes are protected
router.use(auth);

// Habit routes
router.get('/', habitController.getHabits);
router.get('/analytics', habitController.getHabitAnalytics);
router.post('/', habitController.createHabit);
router.put('/:id', habitController.updateHabit);
router.delete('/:id', habitController.deleteHabit);
router.post('/:id/log', habitController.logHabitCompletion);

module.exports = router;
