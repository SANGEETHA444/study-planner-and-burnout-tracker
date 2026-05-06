const express = require('express');
const router = express.Router();
const goalController = require('../controllers/goalController');
const auth = require('../middleware/auth');
const { validateGoal } = require('../utils/validation');

// All routes are protected
router.use(auth);

// Goal routes
router.get('/', goalController.getGoals);
router.get('/:id', goalController.getGoalById);
router.post('/', validateGoal, goalController.createGoal);
router.put('/:id', validateGoal, goalController.updateGoal);
router.delete('/:id', goalController.deleteGoal);
router.patch('/:id/progress', goalController.updateGoalProgress);

module.exports = router;
