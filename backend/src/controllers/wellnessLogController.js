const { PrismaClient } = require('@prisma/client');
const { getDayRange } = require('../utils/helpers');

const prisma = new PrismaClient();

// Get wellness logs
const getWellnessLogs = async (req, res) => {
  try {
    const { period = '7' } = req.query;
    const days = parseInt(period);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const wellnessLogs = await prisma.wellnessLog.findMany({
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
        wellnessLogs
      }
    });
  } catch (error) {
    console.error('Get wellness logs error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Create wellness log
const createWellnessLog = async (req, res) => {
  try {
    const { sleepHours, waterIntake, breaksTaken, exerciseDone, meditationDone } = req.body;
    const today = new Date();
    const { startOfDay, endOfDay } = getDayRange(today);

    // Check if wellness log already exists for today
    const existingLog = await prisma.wellnessLog.findFirst({
      where: {
        userId: req.user.id,
        date: {
          gte: startOfDay,
          lte: endOfDay
        }
      }
    });

    let wellnessLog;
    if (existingLog) {
      // Update existing log
      wellnessLog = await prisma.wellnessLog.update({
        where: { id: existingLog.id },
        data: {
          sleepHours,
          waterIntake,
          breaksTaken,
          exerciseDone,
          meditationDone
        }
      });
    } else {
      // Create new log
      wellnessLog = await prisma.wellnessLog.create({
        data: {
          sleepHours,
          waterIntake,
          breaksTaken,
          exerciseDone,
          meditationDone,
          userId: req.user.id,
          date: today
        }
      });
    }

    res.status(201).json({
      status: 'success',
      message: existingLog ? 'Wellness log updated successfully' : 'Wellness log created successfully',
      data: {
        wellnessLog
      }
    });
  } catch (error) {
    console.error('Create wellness log error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Get wellness analytics
const getWellnessAnalytics = async (req, res) => {
  try {
    const { period = '7' } = req.query;
    const days = parseInt(period);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const wellnessLogs = await prisma.wellnessLog.findMany({
      where: {
        userId: req.user.id,
        date: {
          gte: startDate
        }
      },
      orderBy: { date: 'asc' }
    });

    if (wellnessLogs.length === 0) {
      return res.status(200).json({
        status: 'success',
        data: {
          analytics: {
            totalDays: 0,
            averageSleep: 0,
            averageWaterIntake: 0,
            averageBreaks: 0,
            exercisePercentage: 0,
            meditationPercentage: 0,
            sleepGoalAchievement: 0,
            trends: {
              sleep: 'insufficient_data',
              water: 'insufficient_data',
              exercise: 'insufficient_data'
            }
          }
        }
      });
    }

    // Calculate averages
    const totalLogs = wellnessLogs.length;
    const averageSleep = Math.round((wellnessLogs.reduce((sum, log) => sum + log.sleepHours, 0) / totalLogs) * 10) / 10;
    const averageWaterIntake = Math.round(wellnessLogs.reduce((sum, log) => sum + log.waterIntake, 0) / totalLogs);
    const averageBreaks = Math.round(wellnessLogs.reduce((sum, log) => sum + log.breaksTaken, 0) / totalLogs);

    // Calculate percentages
    const exerciseDays = wellnessLogs.filter(log => log.exerciseDone).length;
    const meditationDays = wellnessLogs.filter(log => log.meditationDone).length;
    const exercisePercentage = Math.round((exerciseDays / totalLogs) * 100);
    const meditationPercentage = Math.round((meditationDays / totalLogs) * 100);

    // Get user's sleep goal
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { sleepGoal: true }
    });

    const sleepGoal = user?.sleepGoal || 8;
    const daysMeetingSleepGoal = wellnessLogs.filter(log => log.sleepHours >= sleepGoal).length;
    const sleepGoalAchievement = Math.round((daysMeetingSleepGoal / totalLogs) * 100);

    // Calculate trends
    const recentLogs = wellnessLogs.slice(-Math.ceil(totalLogs / 2));
    const olderLogs = wellnessLogs.slice(0, Math.floor(totalLogs / 2));

    const recentSleepAvg = recentLogs.reduce((sum, log) => sum + log.sleepHours, 0) / recentLogs.length;
    const olderSleepAvg = olderLogs.length > 0 ? olderLogs.reduce((sum, log) => sum + log.sleepHours, 0) / olderLogs.length : recentSleepAvg;

    const sleepTrend = recentSleepAvg > olderSleepAvg ? 'improving' : 
                      recentSleepAvg < olderSleepAvg ? 'declining' : 'stable';

    const recentWaterAvg = recentLogs.reduce((sum, log) => sum + log.waterIntake, 0) / recentLogs.length;
    const olderWaterAvg = olderLogs.length > 0 ? olderLogs.reduce((sum, log) => sum + log.waterIntake, 0) / olderLogs.length : recentWaterAvg;

    const waterTrend = recentWaterAvg > olderWaterAvg ? 'improving' : 
                      recentWaterAvg < olderWaterAvg ? 'declining' : 'stable';

    const recentExercisePercentage = (recentLogs.filter(log => log.exerciseDone).length / recentLogs.length) * 100;
    const olderExercisePercentage = olderLogs.length > 0 ? (olderLogs.filter(log => log.exerciseDone).length / olderLogs.length) * 100 : recentExercisePercentage;

    const exerciseTrend = recentExercisePercentage > olderExercisePercentage ? 'improving' : 
                         recentExercisePercentage < olderExercisePercentage ? 'declining' : 'stable';

    res.status(200).json({
      status: 'success',
      data: {
        analytics: {
          totalDays: totalLogs,
          averageSleep,
          averageWaterIntake,
          averageBreaks,
          exercisePercentage,
          meditationPercentage,
          sleepGoalAchievement,
          trends: {
            sleep: sleepTrend,
            water: waterTrend,
            exercise: exerciseTrend
          }
        }
      }
    });
  } catch (error) {
    console.error('Get wellness analytics error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Get today's wellness
const getTodayWellness = async (req, res) => {
  try {
    const today = new Date();
    const { startOfDay, endOfDay } = getDayRange(today);

    const todayWellness = await prisma.wellnessLog.findFirst({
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
        wellness: todayWellness
      }
    });
  } catch (error) {
    console.error('Get today wellness error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

module.exports = {
  getWellnessLogs,
  createWellnessLog,
  getWellnessAnalytics,
  getTodayWellness
};
