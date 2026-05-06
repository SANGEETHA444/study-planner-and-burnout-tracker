const { PrismaClient } = require('@prisma/client');
const { getDayRange } = require('../utils/helpers');

const prisma = new PrismaClient();

// Get journal entries
const getJournalEntries = async (req, res) => {
  try {
    const { period = '30' } = req.query;
    const days = parseInt(period);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const journalEntries = await prisma.journalEntry.findMany({
      where: {
        userId: req.user.id,
        date: {
          gte: startDate
        }
      },
      orderBy: { date: 'desc' }
    });

    res.status(200).json({
      status: 'success',
      data: {
        journalEntries
      }
    });
  } catch (error) {
    console.error('Get journal entries error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Create journal entry
const createJournalEntry = async (req, res) => {
  try {
    const { completedToday, stressReason, goodThings, improveTomorrow } = req.body;
    const today = new Date();
    const { startOfDay, endOfDay } = getDayRange(today);

    // Check if entry already exists for today
    const existingEntry = await prisma.journalEntry.findFirst({
      where: {
        userId: req.user.id,
        date: {
          gte: startOfDay,
          lte: endOfDay
        }
      }
    });

    let journalEntry;
    if (existingEntry) {
      // Update existing entry
      journalEntry = await prisma.journalEntry.update({
        where: { id: existingEntry.id },
        data: {
          completedToday,
          stressReason,
          goodThings,
          improveTomorrow
        }
      });
    } else {
      // Create new entry
      journalEntry = await prisma.journalEntry.create({
        data: {
          completedToday,
          stressReason,
          goodThings,
          improveTomorrow,
          userId: req.user.id,
          date: today
        }
      });
    }

    res.status(201).json({
      status: 'success',
      message: existingEntry ? 'Journal entry updated successfully' : 'Journal entry created successfully',
      data: {
        journalEntry
      }
    });
  } catch (error) {
    console.error('Create journal entry error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Get journal entry by date
const getJournalEntryByDate = async (req, res) => {
  try {
    const { date } = req.params;
    const targetDate = new Date(date);
    const { startOfDay, endOfDay } = getDayRange(targetDate);

    const journalEntry = await prisma.journalEntry.findFirst({
      where: {
        userId: req.user.id,
        date: {
          gte: startOfDay,
          lte: endOfDay
        }
      }
    });

    res.status(200).json({
      status: 'success',
      data: {
        journalEntry
      }
    });
  } catch (error) {
    console.error('Get journal entry by date error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Update journal entry
const updateJournalEntry = async (req, res) => {
  try {
    const { id } = req.params;
    const { completedToday, stressReason, goodThings, improveTomorrow } = req.body;

    // Check if entry belongs to user
    const existingEntry = await prisma.journalEntry.findFirst({
      where: { id, userId: req.user.id }
    });

    if (!existingEntry) {
      return res.status(404).json({
        status: 'error',
        message: 'Journal entry not found'
      });
    }

    const updatedEntry = await prisma.journalEntry.update({
      where: { id },
      data: {
        ...(completedToday !== undefined && { completedToday }),
        ...(stressReason !== undefined && { stressReason }),
        ...(goodThings !== undefined && { goodThings }),
        ...(improveTomorrow !== undefined && { improveTomorrow })
      }
    });

    res.status(200).json({
      status: 'success',
      message: 'Journal entry updated successfully',
      data: {
        journalEntry: updatedEntry
      }
    });
  } catch (error) {
    console.error('Update journal entry error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Delete journal entry
const deleteJournalEntry = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if entry belongs to user
    const existingEntry = await prisma.journalEntry.findFirst({
      where: { id, userId: req.user.id }
    });

    if (!existingEntry) {
      return res.status(404).json({
        status: 'error',
        message: 'Journal entry not found'
      });
    }

    await prisma.journalEntry.delete({
      where: { id }
    });

    res.status(200).json({
      status: 'success',
      message: 'Journal entry deleted successfully'
    });
  } catch (error) {
    console.error('Delete journal entry error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Get today's journal entry
const getTodayJournalEntry = async (req, res) => {
  try {
    const today = new Date();
    const { startOfDay, endOfDay } = getDayRange(today);

    const todayEntry = await prisma.journalEntry.findFirst({
      where: {
        userId: req.user.id,
        date: {
          gte: startOfDay,
          lte: endOfDay
        }
      }
    });

    res.status(200).json({
      status: 'success',
      data: {
        journalEntry: todayEntry
      }
    });
  } catch (error) {
    console.error('Get today journal entry error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

module.exports = {
  getJournalEntries,
  createJournalEntry,
  getJournalEntryByDate,
  updateJournalEntry,
  deleteJournalEntry,
  getTodayJournalEntry
};
