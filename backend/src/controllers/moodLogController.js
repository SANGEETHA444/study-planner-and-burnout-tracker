const { PrismaClient } = require('@prisma/client');
const { getDayRange, getWeekRange, getMonthRange } = require('../utils/helpers');

const prisma = new PrismaClient();

// Get mood logs
const getMoodLogs = async (req, res) => {
  try {
    const { period = '7' } = req.query;
    const days = parseInt(period);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const moodLogs = await prisma.moodLog.findMany({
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
        moodLogs
      }
    });
  } catch (error) {
    console.error('Get mood logs error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Create mood log
const createMoodLog = async (req, res) => {
  try {
    const { mood, stressLevel, motivationLevel, energyLevel, notes } = req.body;
    const today = new Date();
    const { startOfDay, endOfDay } = getDayRange(today);

    // Check if mood log already exists for today
    const existingLog = await prisma.moodLog.findFirst({
      where: {
        userId: req.user.id,
        date: {
          gte: startOfDay,
          lte: endOfDay
        }
      }
    });

    let moodLog;
    if (existingLog) {
      // Update existing log
      moodLog = await prisma.moodLog.update({
        where: { id: existingLog.id },
        data: {
          mood,
          stressLevel,
          motivationLevel,
          energyLevel,
          notes
        }
      });
    } else {
      // Create new log
      moodLog = await prisma.moodLog.create({
        data: {
          mood,
          stressLevel,
          motivationLevel,
          energyLevel,
          notes,
          userId: req.user.id,
          date: today
        }
      });
    }

    res.status(201).json({
      status: 'success',
      message: existingLog ? 'Mood log updated successfully' : 'Mood log created successfully',
      data: {
        moodLog
      }
    });
  } catch (error) {
    console.error('Create mood log error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Get mood analytics
const getMoodAnalytics = async (req, res) => {
  try {
    const { period = '7' } = req.query;
    const days = parseInt(period);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const moodLogs = await prisma.moodLog.findMany({
      where: {
        userId: req.user.id,
        date: {
          gte: startDate
        }
      },
      orderBy: { date: 'asc' }
    });

    if (moodLogs.length === 0) {
      return res.status(200).json({
        status: 'success',
        data: {
          analytics: {
            totalDays: 0,
            averageStress: 0,
            averageMotivation: 0,
            averageEnergy: 0,
            moodDistribution: {},
            trend: 'insufficient_data'
          }
        }
      });
    }

    // Calculate averages
    const totalLogs = moodLogs.length;
    const averageStress = Math.round(moodLogs.reduce((sum, log) => sum + log.stressLevel, 0) / totalLogs);
    const averageMotivation = Math.round(moodLogs.reduce((sum, log) => sum + log.motivationLevel, 0) / totalLogs);
    const averageEnergy = Math.round(moodLogs.reduce((sum, log) => sum + log.energyLevel, 0) / totalLogs);

    // Mood distribution
    const moodDistribution = moodLogs.reduce((acc, log) => {
      acc[log.mood] = (acc[log.mood] || 0) + 1;
      return acc;
    }, {});

    // Calculate trend
    const recentLogs = moodLogs.slice(-Math.ceil(totalLogs / 2));
    const olderLogs = moodLogs.slice(0, Math.floor(totalLogs / 2));

    const recentAvg = recentLogs.reduce((sum, log) => sum + log.motivationLevel, 0) / recentLogs.length;
    const olderAvg = olderLogs.length > 0 ? olderLogs.reduce((sum, log) => sum + log.motivationLevel, 0) / olderLogs.length : recentAvg;

    const trend = recentAvg > olderAvg ? 'improving' : 
                  recentAvg < olderAvg ? 'declining' : 'stable';

    res.status(200).json({
      status: 'success',
      data: {
        analytics: {
          totalDays: totalLogs,
          averageStress,
          averageMotivation,
          averageEnergy,
          moodDistribution,
          trend
        }
      }
    });
  } catch (error) {
    console.error('Get mood analytics error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Get today's mood
const getTodayMood = async (req, res) => {
  try {
    const today = new Date();
    const { startOfDay, endOfDay } = getDayRange(today);

    const todayMood = await prisma.moodLog.findFirst({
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
        mood: todayMood
      }
    });
  } catch (error) {
    console.error('Get today mood error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

module.exports = {
  getMoodLogs,
  createMoodLog,
  getMoodAnalytics,
  getTodayMood
};
