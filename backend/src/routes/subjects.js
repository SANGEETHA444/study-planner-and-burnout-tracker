const express = require('express');
const router = express.Router();
const subjectController = require('../controllers/subjectController');
const auth = require('../middleware/auth');
const { validateSubject } = require('../utils/validation');

// All routes are protected
router.use(auth);

// Subject routes
router.get('/', subjectController.getSubjects);
router.get('/:id', subjectController.getSubjectById);
router.post('/', validateSubject, subjectController.createSubject);
router.put('/:id', validateSubject, subjectController.updateSubject);
router.delete('/:id', subjectController.deleteSubject);

// Topic routes
router.post('/:subjectId/topics', subjectController.createTopic);
router.put('/topics/:id', subjectController.updateTopic);
router.delete('/topics/:id', subjectController.deleteTopic);

module.exports = router;
