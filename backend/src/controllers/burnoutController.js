const { PrismaClient } = require('@prisma/client');
const { getDayRange, calculateBurnoutScore } = require('../utils/helpers');

const prisma = new PrismaClient();

// Calculate and store burnout score
const calculateBurnout = async (req, res) => {
  try {
    const userId = req.user.id;
    const today = new Date();
    const { startOfDay, endOfDay } = getDayRange(today);

    // Get today's mood log
    const todayMoodLog = await prisma.moodLog.findFirst({
      where: {
        userId,
        date: {
          gte: startOfDay,
          lte: endOfDay
        }
      }
    });

    // Get today's wellness log
    const todayWellnessLog = await prisma.wellnessLog.findFirst({
      where: {
        userId,
        date: {
          gte: startOfDay,
          lte: endOfDay
        }
      }
    });

    // Get today's study hours
    const todayStudyLogs = await prisma.studyLog.aggregate({
      where: {
        userId,
        date: {
          gte: startOfDay,
          lte: endOfDay
        }
      },
      _sum: {
        hoursStudied: true
      }
    });

    // Get pending tasks count
    const pendingTasks = await prisma.task.count({
      where: {
        userId,
        status: 'PENDING',
        dueDate: {
          gte: startOfDay
        }
      }
    });

    // Get user's study streak
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { studyStreak: true }
    });

    // Prepare data for burnout calculation
    const burnoutData = {
      stressLevel: todayMoodLog?.stressLevel || 5,
      sleepHours: todayWellnessLog?.sleepHours || 7,
      studyHours: todayStudyLogs._sum.hoursStudied || 0,
      pendingTasks,
      motivationLevel: todayMoodLog?.motivationLevel || 5,
      energyLevel: todayMoodLog?.energyLevel || 5,
      breaksTaken: todayWellnessLog?.breaksTaken || 3,
      studyStreak: user?.studyStreak || 0
    };

    // Calculate burnout score
    const burnoutResult = calculateBurnoutScore(burnoutData);

    // Store burnout record
    const burnoutRecord = await prisma.burnoutRecord.create({
      data: {
        score: burnoutResult.score,
        level: burnoutResult.level,
        reasons: burnoutResult.reasons,
        suggestions: burnoutResult.suggestions,
        userId
      }
    });

    res.status(200).json({
      status: 'success',
      message: 'Burnout score calculated successfully',
      data: {
        burnout: {
          score: burnoutResult.score,
          level: burnoutResult.level,
          reasons: burnoutResult.reasons,
          suggestions: burnoutResult.suggestions,
          data: burnoutData
        },
        record: burnoutRecord
      }
    });
  } catch (error) {
    console.error('Calculate burnout error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Get burnout history
const getBurnoutHistory = async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const burnoutRecords = await prisma.burnoutRecord.findMany({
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
        burnoutRecords
      }
    });
  } catch (error) {
    console.error('Get burnout history error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Get current burnout status
const getCurrentBurnoutStatus = async (req, res) => {
  try {
    const today = new Date();
    const { startOfDay, endOfDay } = getDayRange(today);

    const currentBurnout = await prisma.burnoutRecord.findFirst({
      where: {
        userId: req.user.id,
        date: {
          gte: startOfDay,
          lte: endOfDay
        }
      },
      orderBy: { date: 'desc' }
    });

    if (!currentBurnout) {
      return res.status(200).json({
        status: 'success',
        message: 'No burnout data available for today',
        data: {
          burnout: null
        }
      });
    }

    res.status(200).json({
      status: 'success',
      data: {
        burnout: currentBurnout
      }
    });
  } catch (error) {
    console.error('Get current burnout status error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Get burnout analytics
const getBurnoutAnalytics = async (req, res) => {
  try {
    const { period = '30' } = req.query;
    const days = parseInt(period);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const burnoutRecords = await prisma.burnoutRecord.findMany({
      where: {
        userId: req.user.id,
        date: {
          gte: startDate
        }
      },
      orderBy: { date: 'asc' }
    });

    // Calculate analytics
    const totalRecords = burnoutRecords.length;
    const averageScore = totalRecords > 0 
      ? burnoutRecords.reduce((sum, record) => sum + record.score, 0) / totalRecords 
      : 0;

    const levelCounts = burnoutRecords.reduce((acc, record) => {
      acc[record.level] = (acc[record.level] || 0) + 1;
      return acc;
    }, {});

    const highRiskDays = levelCounts.HIGH || 0;
    const moderateRiskDays = levelCounts.MODERATE || 0;
    const lowRiskDays = levelCounts.LOW || 0;

    // Trend analysis
    const recentRecords = burnoutRecords.slice(-7); // Last 7 days
    const recentAverage = recentRecords.length > 0
      ? recentRecords.reduce((sum, record) => sum + record.score, 0) / recentRecords.length
      : 0;

    const olderRecords = burnoutRecords.slice(-14, -7); // Previous 7 days
    const olderAverage = olderRecords.length > 0
      ? olderRecords.reduce((sum, record) => sum + record.score, 0) / olderRecords.length
      : 0;

    const trend = recentAverage > olderAverage ? 'increasing' : 
                  recentAverage < olderAverage ? 'decreasing' : 'stable';

    res.status(200).json({
      status: 'success',
      data: {
        analytics: {
          period: days,
          totalRecords,
          averageScore: Math.round(averageScore),
          levelDistribution: {
            high: highRiskDays,
            moderate: moderateRiskDays,
            low: lowRiskDays
          },
          trend,
          recentAverage: Math.round(recentAverage),
          riskPercentage: totalRecords > 0 ? Math.round((highRiskDays / totalRecords) * 100) : 0
        }
      }
    });
  } catch (error) {
    console.error('Get burnout analytics error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Get recovery suggestions
const getRecoverySuggestions = async (req, res) => {
  try {
    const today = new Date();
    const { startOfDay, endOfDay } = getDayRange(today);

    const currentBurnout = await prisma.burnoutRecord.findFirst({
      where: {
        userId: req.user.id,
        date: {
          gte: startOfDay,
          lte: endOfDay
        }
      },
      orderBy: { date: 'desc' }
    });

    if (!currentBurnout) {
      return res.status(200).json({
        status: 'success',
        message: 'No burnout data available for today',
        data: {
          suggestions: [
            'Start tracking your mood and wellness to get personalized recommendations',
            'Take regular breaks during study sessions',
            'Maintain a consistent sleep schedule',
            'Stay hydrated and eat nutritious meals'
          ]
        }
      });
    }

    // Get additional context for better suggestions
    const todayStudyLogs = await prisma.studyLog.aggregate({
      where: {
        userId: req.user.id,
        date: {
          gte: startOfDay,
          lte: endOfDay
        }
      },
      _sum: {
        hoursStudied: true
      }
    });

    const tomorrowSuggestions = [];

    if (currentBurnout.level === 'HIGH') {
      tomorrowSuggestions.push(
        'Consider taking a complete rest day tomorrow',
        'Reduce study load to 50% of normal',
        'Focus on light revision only',
        'Schedule extra sleep (8-9 hours)',
        'Avoid any stressful activities'
      );
    } else if (currentBurnout.level === 'MODERATE') {
      tomorrowSuggestions.push(
        'Reduce study hours by 25%',
        'Focus on easier subjects tomorrow',
        'Take more frequent breaks',
        'Practice relaxation techniques',
        'Ensure 7-8 hours of sleep'
      );
    }

    // Add specific suggestions based on burnout reasons
    if (currentBurnout.reasons.includes('High stress level detected')) {
      tomorrowSuggestions.push('Practice meditation or deep breathing exercises');
    }

    if (currentBurnout.reasons.includes('Insufficient sleep')) {
      tomorrowSuggestions.push('Prioritize sleep - aim for 8 hours tonight');
    }

    if (currentBurnout.reasons.includes('Excessive study hours')) {
      tomorrowSuggestions.push('Limit study time to 6 hours maximum tomorrow');
    }

    if (currentBurnout.reasons.includes('Too many pending tasks')) {
      tomorrowSuggestions.push('Focus on completing 2-3 high-priority tasks only');
    }

    res.status(200).json({
      status: 'success',
      data: {
        currentLevel: currentBurnout.level,
        currentScore: currentBurnout.score,
        reasons: currentBurnout.reasons,
        suggestions: tomorrowSuggestions
      }
    });
  } catch (error) {
    console.error('Get recovery suggestions error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

module.exports = {
  calculateBurnout,
  getBurnoutHistory,
  getCurrentBurnoutStatus,
  getBurnoutAnalytics,
  getRecoverySuggestions
};
