const express = require('express');
const router = express.Router();
const achievementController = require('../controllers/achievementController');
const auth = require('../middleware/auth');

// All routes are protected
router.use(auth);

// Achievement routes
router.get('/', achievementController.getAchievements);
router.get('/user', achievementController.getUserAchievements);
router.post('/:achievementId/award', achievementController.awardAchievement);

module.exports = router;
