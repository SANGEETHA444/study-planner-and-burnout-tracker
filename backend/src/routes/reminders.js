const express = require('express');
const router = express.Router();
const reminderController = require('../controllers/reminderController');
const auth = require('../middleware/auth');

// All routes are protected
router.use(auth);

// Reminder routes
router.get('/', reminderController.getReminders);
router.get('/upcoming', reminderController.getUpcomingReminders);
router.post('/', reminderController.createReminder);
router.put('/:id', reminderController.updateReminder);
router.delete('/:id', reminderController.deleteReminder);

module.exports = router;
