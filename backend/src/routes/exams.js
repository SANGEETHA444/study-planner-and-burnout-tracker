const express = require('express');
const router = express.Router();
const examController = require('../controllers/examController');
const auth = require('../middleware/auth');
const { validateExam } = require('../utils/validation');

// All routes are protected
router.use(auth);

// Exam routes
router.get('/', examController.getExams);
router.get('/upcoming', examController.getUpcomingExams);
router.get('/:id', examController.getExamById);
router.post('/', validateExam, examController.createExam);
router.put('/:id', validateExam, examController.updateExam);
router.delete('/:id', examController.deleteExam);

module.exports = router;
