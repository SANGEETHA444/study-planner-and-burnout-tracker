const { PrismaClient } = require('@prisma/client');
const { getDayRange } = require('../utils/helpers');

const prisma = new PrismaClient();

// Get all habits for a user
const getHabits = async (req, res) => {
  try {
    const habits = await prisma.habit.findMany({
      where: { userId: req.user.id },
      include: {
        habitLogs: {
          where: {
            date: {
              gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // Last 30 days
            }
          },
          orderBy: { date: 'desc' }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.status(200).json({
      status: 'success',
      data: {
        habits
      }
    });
  } catch (error) {
    console.error('Get habits error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Create habit
const createHabit = async (req, res) => {
  try {
    const { name, description, targetValue } = req.body;

    const habit = await prisma.habit.create({
      data: {
        name,
        description,
        targetValue: targetValue || 1,
        userId: req.user.id
      }
    });

    res.status(201).json({
      status: 'success',
      message: 'Habit created successfully',
      data: {
        habit
      }
    });
  } catch (error) {
    console.error('Create habit error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Update habit
const updateHabit = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, targetValue } = req.body;

    // Check if habit belongs to user
    const existingHabit = await prisma.habit.findFirst({
      where: { id, userId: req.user.id }
    });

    if (!existingHabit) {
      return res.status(404).json({
        status: 'error',
        message: 'Habit not found'
      });
    }

    const updatedHabit = await prisma.habit.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(description !== undefined && { description }),
        ...(targetValue && { targetValue })
      }
    });

    res.status(200).json({
      status: 'success',
      message: 'Habit updated successfully',
      data: {
        habit: updatedHabit
      }
    });
  } catch (error) {
    console.error('Update habit error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Delete habit
const deleteHabit = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if habit belongs to user
    const existingHabit = await prisma.habit.findFirst({
      where: { id, userId: req.user.id }
    });

    if (!existingHabit) {
      return res.status(404).json({
        status: 'error',
        message: 'Habit not found'
      });
    }

    await prisma.habit.delete({
      where: { id }
    });

    res.status(200).json({
      status: 'success',
      message: 'Habit deleted successfully'
    });
  } catch (error) {
    console.error('Delete habit error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Log habit completion
const logHabitCompletion = async (req, res) => {
  try {
    const { habitId } = req.params;
    const { completed, value } = req.body;
    const today = new Date();
    const { startOfDay, endOfDay } = getDayRange(today);

    // Check if habit belongs to user
    const habit = await prisma.habit.findFirst({
      where: { id: habitId, userId: req.user.id }
    });

    if (!habit) {
      return res.status(404).json({
        status: 'error',
        message: 'Habit not found'
      });
    }

    // Check if log already exists for today
    const existingLog = await prisma.habitLog.findFirst({
      where: {
        habitId,
        date: {
          gte: startOfDay,
          lte: endOfDay
        }
      }
    });

    let habitLog;
    if (existingLog) {
      // Update existing log
      habitLog = await prisma.habitLog.update({
        where: { id: existingLog.id },
        data: {
          completed,
          value: value || (completed ? habit.targetValue : 0)
        }
      });
    } else {
      // Create new log
      habitLog = await prisma.habitLog.create({
        data: {
          habitId,
          completed,
          value: value || (completed ? habit.targetValue : 0)
        }
      });
    }

    res.status(201).json({
      status: 'success',
      message: existingLog ? 'Habit log updated successfully' : 'Habit log created successfully',
      data: {
        habitLog
      }
    });
  } catch (error) {
    console.error('Log habit completion error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Get habit analytics
const getHabitAnalytics = async (req, res) => {
  try {
    const { period = '30' } = req.query;
    const days = parseInt(period);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const habitLogs = await prisma.habitLog.findMany({
      where: {
        habit: {
          userId: req.user.id
        },
        date: {
          gte: startDate
        }
      },
      include: {
        habit: {
          select: {
            id: true,
            name: true,
            targetValue: true
          }
        }
      }
    });

    // Calculate completion rates for each habit
    const habitAnalytics = habitLogs.reduce((acc, log) => {
      const habitId = log.habit.id;
      const habitName = log.habit.name;
      const targetValue = log.habit.targetValue;

      if (!acc[habitId]) {
        acc[habitId] = {
          habitId,
          habitName,
          targetValue,
          totalDays: 0,
          completedDays: 0,
          completionRate: 0
        };
      }

      acc[habitId].totalDays += 1;
      if (log.completed) {
        acc[habitId].completedDays += 1;
      }

      return acc;
    }, {});

    // Calculate completion rates
    Object.values(habitAnalytics).forEach(analytics => {
      analytics.completionRate = analytics.totalDays > 0 
        ? Math.round((analytics.completedDays / analytics.totalDays) * 100)
        : 0;
    });

    res.status(200).json({
      status: 'success',
      data: {
        analytics: Object.values(habitAnalytics)
      }
    });
  } catch (error) {
    console.error('Get habit analytics error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

module.exports = {
  getHabits,
  createHabit,
  updateHabit,
  deleteHabit,
  logHabitCompletion,
  getHabitAnalytics
};
