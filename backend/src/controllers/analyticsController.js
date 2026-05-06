const { PrismaClient } = require('@prisma/client');
const { getDayRange, getWeekRange, getMonthRange } = require('../utils/helpers');

const prisma = new PrismaClient();

// Get comprehensive dashboard analytics
const getDashboardAnalytics = async (req, res) => {
  try {
    const userId = req.user.id;
    const today = new Date();
    const { startOfDay, endOfDay } = getDayRange(today);
    const { startOfWeek, endOfWeek } = getWeekRange(today);
    const { startOfMonth, endOfMonth } = getMonthRange(today);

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

    // Get pending and completed tasks
    const [pendingTasks, completedTasksToday] = await Promise.all([
      prisma.task.count({
        where: {
          userId,
          status: 'PENDING',
          dueDate: {
            gte: startOfDay
          }
        }
      }),
      prisma.task.count({
        where: {
          userId,
          status: 'COMPLETED',
          updatedAt: {
            gte: startOfDay,
            lte: endOfDay
          }
        }
      })
    ]);

    // Get current burnout status
    const currentBurnout = await prisma.burnoutRecord.findFirst({
      where: {
        userId,
        date: {
          gte: startOfDay,
          lte: endOfDay
        }
      },
      orderBy: { date: 'desc' }
    });

    // Get latest mood log
    const latestMoodLog = await prisma.moodLog.findFirst({
      where: { userId },
      orderBy: { date: 'desc' },
      select: {
        mood: true,
        stressLevel: true,
        motivationLevel: true,
        energyLevel: true,
        date: true
      }
    });

    // Get latest wellness log
    const latestWellnessLog = await prisma.wellnessLog.findFirst({
      where: { userId },
      orderBy: { date: 'desc' },
      select: {
        sleepHours: true,
        date: true
      }
    });

    // Get upcoming exams
    const upcomingExams = await prisma.exam.count({
      where: {
        userId,
        examDate: {
          gte: today
        }
      }
    });

    // Get user's study streak
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { studyStreak: true, habitStreak: true, focusStreak: true, totalXP: true }
    });

    // Get weekly study hours
    const weeklyStudyLogs = await prisma.studyLog.aggregate({
      where: {
        userId,
        date: {
          gte: startOfWeek,
          lte: endOfWeek
        }
      },
      _sum: {
        hoursStudied: true
      }
    });

    // Get focus sessions today
    const focusSessionsToday = await prisma.focusSession.count({
      where: {
        userId,
        completedAt: {
          gte: startOfDay,
          lte: endOfDay
        }
      }
    });

    // Get subject progress
    const subjects = await prisma.subject.findMany({
      where: { userId },
      include: {
        topics: {
          select: {
            status: true
          }
        }
      }
    });

    const subjectProgress = subjects.map(subject => {
      const totalTopics = subject.topics.length;
      const completedTopics = subject.topics.filter(topic => topic.status === 'COMPLETED').length;
      const progressPercentage = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;
      
      return {
        id: subject.id,
        subjectName: subject.subjectName,
        subjectCode: subject.subjectCode,
        totalTopics,
        completedTopics,
        progressPercentage
      };
    });

    // Get weekly productivity data
    const weeklyStudyData = await prisma.studyLog.findMany({
      where: {
        userId,
        date: {
          gte: startOfWeek,
          lte: endOfWeek
        }
      },
      select: {
        date: true,
        hoursStudied: true
      }
    });

    const weeklyProductivity = weeklyStudyData.reduce((acc, log) => {
      const dateStr = log.date.toISOString().split('T')[0];
      acc[dateStr] = (acc[dateStr] || 0) + log.hoursStudied;
      return acc;
    }, {});

    // Get mood trend data
    const moodTrendData = await prisma.moodLog.findMany({
      where: {
        userId,
        date: {
          gte: startOfWeek,
          lte: endOfWeek
        }
      },
      select: {
        date: true,
        mood: true,
        stressLevel: true,
        motivationLevel: true
      }
    });

    const moodTrend = moodTrendData.map(log => ({
      date: log.date.toISOString().split('T')[0],
      mood: log.mood,
      stressLevel: log.stressLevel,
      motivationLevel: log.motivationLevel
    }));

    res.status(200).json({
      status: 'success',
      data: {
        todayStudyHours: todayStudyLogs._sum.hoursStudied || 0,
        weeklyStudyHours: weeklyStudyLogs._sum.hoursStudied || 0,
        pendingTasks,
        completedTasksToday,
        currentBurnout,
        latestMoodLog,
        latestWellnessLog,
        upcomingExams,
        studyStreak: user?.studyStreak || 0,
        habitStreak: user?.habitStreak || 0,
        focusStreak: user?.focusStreak || 0,
        totalXP: user?.totalXP || 0,
        focusSessionsToday,
        subjectProgress,
        weeklyProductivity,
        moodTrend
      }
    });
  } catch (error) {
    console.error('Get dashboard analytics error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Get study hours chart data
const getStudyHoursChart = async (req, res) => {
  try {
    const { period = '30' } = req.query;
    const days = parseInt(period);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const studyLogs = await prisma.studyLog.findMany({
      where: {
        userId: req.user.id,
        date: {
          gte: startDate
        }
      },
      select: {
        date: true,
        hoursStudied: true
      },
      orderBy: { date: 'asc' }
    });

    const chartData = studyLogs.reduce((acc, log) => {
      const dateStr = log.date.toISOString().split('T')[0];
      acc[dateStr] = (acc[dateStr] || 0) + log.hoursStudied;
      return acc;
    }, {});

    const formattedData = Object.entries(chartData).map(([date, hours]) => ({
      date,
      hours: Math.round(hours * 10) / 10
    }));

    res.status(200).json({
      status: 'success',
      data: {
        chartData: formattedData
      }
    });
  } catch (error) {
    console.error('Get study hours chart error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Get subject progress chart data
const getSubjectProgressChart = async (req, res) => {
  try {
    const subjects = await prisma.subject.findMany({
      where: { userId: req.user.id },
      include: {
        topics: {
          select: {
            status: true
          }
        },
        studyLogs: {
          select: {
            hoursStudied: true
          }
        }
      }
    });

    const subjectData = subjects.map(subject => {
      const totalTopics = subject.topics.length;
      const completedTopics = subject.topics.filter(topic => topic.status === 'COMPLETED').length;
      const totalHours = subject.studyLogs.reduce((sum, log) => sum + log.hoursStudied, 0);
      const progressPercentage = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;
      
      return {
        subjectName: subject.subjectName,
        subjectCode: subject.subjectCode,
        totalTopics,
        completedTopics,
        progressPercentage,
        totalHours: Math.round(totalHours * 10) / 10
      };
    });

    res.status(200).json({
      status: 'success',
      data: {
        subjectData
      }
    });
  } catch (error) {
    console.error('Get subject progress chart error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Get task completion chart data
const getTaskCompletionChart = async (req, res) => {
  try {
    const { period = '30' } = req.query;
    const days = parseInt(period);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const tasks = await prisma.task.findMany({
      where: {
        userId: req.user.id,
        updatedAt: {
          gte: startDate
        }
      },
      select: {
        updatedAt: true,
        status: true
      }
    });

    const completionData = tasks.reduce((acc, task) => {
      const dateStr = task.updatedAt.toISOString().split('T')[0];
      if (!acc[dateStr]) {
        acc[dateStr] = { completed: 0, pending: 0 };
      }
      if (task.status === 'COMPLETED') {
        acc[dateStr].completed += 1;
      } else {
        acc[dateStr].pending += 1;
      }
      return acc;
    }, {});

    const formattedData = Object.entries(completionData).map(([date, data]) => ({
      date,
      completed: data.completed,
      pending: data.pending
    }));

    res.status(200).json({
      status: 'success',
      data: {
        chartData: formattedData
      }
    });
  } catch (error) {
    console.error('Get task completion chart error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Get burnout trend chart data
const getBurnoutTrendChart = async (req, res) => {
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
      select: {
        date: true,
        score: true,
        level: true
      },
      orderBy: { date: 'asc' }
    });

    const chartData = burnoutRecords.map(record => ({
      date: record.date.toISOString().split('T')[0],
      score: record.score,
      level: record.level
    }));

    res.status(200).json({
      status: 'success',
      data: {
        chartData
      }
    });
  } catch (error) {
    console.error('Get burnout trend chart error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

module.exports = {
  getDashboardAnalytics,
  getStudyHoursChart,
  getSubjectProgressChart,
  getTaskCompletionChart,
  getBurnoutTrendChart
};
