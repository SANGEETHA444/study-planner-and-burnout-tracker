const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const auth = require('../middleware/auth');

// All routes are protected
router.use(auth);

// Update profile
router.put('/profile', userController.updateProfile);

// Change password
router.put('/password', userController.changePassword);

// Get user statistics
router.get('/stats', userController.getUserStats);

module.exports = router;
