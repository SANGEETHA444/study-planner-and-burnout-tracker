const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const auth = require('../middleware/auth');
const { validateTask } = require('../utils/validation');

// All routes are protected
router.use(auth);

// Task routes
router.get('/', taskController.getTasks);
router.get('/overdue', taskController.getOverdueTasks);
router.get('/today', taskController.getTodayTasks);
router.get('/:id', taskController.getTaskById);
router.post('/', validateTask, taskController.createTask);
router.put('/:id', validateTask, taskController.updateTask);
router.delete('/:id', taskController.deleteTask);

module.exports = router;
