const express = require('express');
const router = express.Router();
const journalController = require('../controllers/journalController');
const auth = require('../middleware/auth');

// All routes are protected
router.use(auth);

// Journal routes
router.get('/', journalController.getJournalEntries);
router.get('/today', journalController.getTodayJournalEntry);
router.get('/date/:date', journalController.getJournalEntryByDate);
router.post('/', journalController.createJournalEntry);
router.put('/:id', journalController.updateJournalEntry);
router.delete('/:id', journalController.deleteJournalEntry);

module.exports = router;
