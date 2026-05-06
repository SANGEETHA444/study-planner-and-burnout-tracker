const express = require('express');
const router = express.Router();
const studyPlanController = require('../controllers/studyPlanController');
const auth = require('../middleware/auth');

// All routes are protected
router.use(auth);

// Study plan routes
router.get('/', studyPlanController.getStudyPlans);
router.get('/today', studyPlanController.getTodayStudyPlans);
router.get('/week', studyPlanController.getWeekStudyPlans);
router.post('/', studyPlanController.createStudyPlan);
router.put('/:id', studyPlanController.updateStudyPlan);
router.delete('/:id', studyPlanController.deleteStudyPlan);

module.exports = router;
