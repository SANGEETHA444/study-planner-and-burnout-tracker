const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Get all reminders for a user
const getReminders = async (req, res) => {
  try {
    const { type, status } = req.query;
    
    const whereClause = { userId: req.user.id };
    
    if (type) whereClause.type = type;
    if (status) whereClause.status = status;

    const reminders = await prisma.reminder.findMany({
      where: whereClause,
      orderBy: { dateTime: 'asc' }
    });

    res.status(200).json({
      status: 'success',
      data: {
        reminders
      }
    });
  } catch (error) {
    console.error('Get reminders error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Create reminder
const createReminder = async (req, res) => {
  try {
    const { title, type, dateTime } = req.body;

    const reminder = await prisma.reminder.create({
      data: {
        title,
        type,
        dateTime: new Date(dateTime),
        userId: req.user.id
      }
    });

    res.status(201).json({
      status: 'success',
      message: 'Reminder created successfully',
      data: {
        reminder
      }
    });
  } catch (error) {
    console.error('Create reminder error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Update reminder
const updateReminder = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, type, dateTime, status } = req.body;

    // Check if reminder belongs to user
    const existingReminder = await prisma.reminder.findFirst({
      where: { id, userId: req.user.id }
    });

    if (!existingReminder) {
      return res.status(404).json({
        status: 'error',
        message: 'Reminder not found'
      });
    }

    const updatedReminder = await prisma.reminder.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(type && { type }),
        ...(dateTime && { dateTime: new Date(dateTime) }),
        ...(status && { status })
      }
    });

    res.status(200).json({
      status: 'success',
      message: 'Reminder updated successfully',
      data: {
        reminder: updatedReminder
      }
    });
  } catch (error) {
    console.error('Update reminder error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Delete reminder
const deleteReminder = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if reminder belongs to user
    const existingReminder = await prisma.reminder.findFirst({
      where: { id, userId: req.user.id }
    });

    if (!existingReminder) {
      return res.status(404).json({
        status: 'error',
        message: 'Reminder not found'
      });
    }

    await prisma.reminder.delete({
      where: { id }
    });

    res.status(200).json({
      status: 'success',
      message: 'Reminder deleted successfully'
    });
  } catch (error) {
    console.error('Delete reminder error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Get upcoming reminders
const getUpcomingReminders = async (req, res) => {
  try {
    const now = new Date();
    const twentyFourHoursFromNow = new Date();
    twentyFourHoursFromNow.setHours(now.getHours() + 24);

    const upcomingReminders = await prisma.reminder.findMany({
      where: {
        userId: req.user.id,
        dateTime: {
          gte: now,
          lte: twentyFourHoursFromNow
        },
        status: 'PENDING'
      },
      orderBy: { dateTime: 'asc' }
    });

    res.status(200).json({
      status: 'success',
      data: {
        reminders: upcomingReminders
      }
    });
  } catch (error) {
    console.error('Get upcoming reminders error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

module.exports = {
  getReminders,
  createReminder,
  updateReminder,
  deleteReminder,
  getUpcomingReminders
};
