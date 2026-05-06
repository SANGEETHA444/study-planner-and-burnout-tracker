const { PrismaClient } = require('@prisma/client');
const { getDayRange, getWeekRange, getMonthRange } = require('../utils/helpers');

const prisma = new PrismaClient();

// Get study logs
const getStudyLogs = async (req, res) => {
  try {
    const { period = '7', subjectId } = req.query;
    const days = parseInt(period);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const whereClause = {
      userId: req.user.id,
      date: {
        gte: startDate
      }
    };

    if (subjectId) {
      whereClause.subjectId = subjectId;
    }

    const studyLogs = await prisma.studyLog.findMany({
      where: whereClause,
      include: {
        subject: {
          select: {
            id: true,
            subjectName: true,
            subjectCode: true
          }
        },
        topic: {
          select: {
            id: true,
            topicName: true
          }
        }
      },
      orderBy: { date: 'desc' }
    });

    res.status(200).json({
      status: 'success',
      data: {
        studyLogs
      }
    });
  } catch (error) {
    console.error('Get study logs error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Create study log
const createStudyLog = async (req, res) => {
  try {
    const { subjectId, topicId, date, hoursStudied, notes } = req.body;

    // Verify subject belongs to user
    const subject = await prisma.subject.findFirst({
      where: {
        id: subjectId,
        userId: req.user.id
      }
    });

    if (!subject) {
      return res.status(404).json({
        status: 'error',
        message: 'Subject not found'
      });
    }

    // Verify topic belongs to subject (if provided)
    if (topicId) {
      const topic = await prisma.topic.findFirst({
        where: {
          id: topicId,
          subjectId
        }
      });

      if (!topic) {
        return res.status(404).json({
          status: 'error',
          message: 'Topic not found for this subject'
        });
      }
    }

    const studyLog = await prisma.studyLog.create({
      data: {
        subjectId,
        topicId,
        date: new Date(date),
        hoursStudied,
        notes,
        userId: req.user.id
      },
      include: {
        subject: {
          select: {
            id: true,
            subjectName: true,
            subjectCode: true
          }
        },
        topic: {
          select: {
            id: true,
            topicName: true
          }
        }
      }
    });

    res.status(201).json({
      status: 'success',
      message: 'Study log created successfully',
      data: {
        studyLog
      }
    });
  } catch (error) {
    console.error('Create study log error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Get study analytics
const getStudyAnalytics = async (req, res) => {
  try {
    const { period = '7' } = req.query;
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
      include: {
        subject: {
          select: {
            id: true,
            subjectName: true,
            subjectCode: true
          }
        }
      }
    });

    if (studyLogs.length === 0) {
      return res.status(200).json({
        status: 'success',
        data: {
          analytics: {
            totalDays: 0,
            totalHours: 0,
            averageDailyHours: 0,
            subjectBreakdown: {},
            dailyProgress: [],
            weeklyTrend: 'insufficient_data'
          }
        }
      });
    }

    // Calculate total hours and daily average
    const totalHours = Math.round((studyLogs.reduce((sum, log) => sum + log.hoursStudied, 0)) * 10) / 10;
    const uniqueDays = new Set(studyLogs.map(log => log.date.toDateString())).size;
    const averageDailyHours = Math.round((totalHours / uniqueDays) * 10) / 10;

    // Subject breakdown
    const subjectBreakdown = studyLogs.reduce((acc, log) => {
      const subjectName = log.subject.subjectName;
      if (!acc[subjectName]) {
        acc[subjectName] = {
          subjectId: log.subject.id,
          subjectCode: log.subject.subjectCode,
          hours: 0,
          sessions: 0
        };
      }
      acc[subjectName].hours += log.hoursStudied;
      acc[subjectName].sessions += 1;
      return acc;
    }, {});

    // Daily progress
    const dailyProgress = studyLogs.reduce((acc, log) => {
      const dateStr = log.date.toISOString().split('T')[0];
      if (!acc[dateStr]) {
        acc[dateStr] = {
          date: dateStr,
          hours: 0,
          sessions: 0
        };
      }
      acc[dateStr].hours += log.hoursStudied;
      acc[dateStr].sessions += 1;
      return acc;
    }, {});

    const dailyProgressArray = Object.values(dailyProgress).sort((a, b) => 
      new Date(a.date) - new Date(b.date)
    );

    // Weekly trend
    const recentLogs = studyLogs.slice(-7);
    const olderLogs = studyLogs.slice(-14, -7);

    const recentAvg = recentLogs.length > 0 
      ? recentLogs.reduce((sum, log) => sum + log.hoursStudied, 0) / recentLogs.length 
      : 0;
    const olderAvg = olderLogs.length > 0 
      ? olderLogs.reduce((sum, log) => sum + log.hoursStudied, 0) / olderLogs.length 
      : recentAvg;

    const weeklyTrend = recentAvg > olderAvg ? 'increasing' : 
                       recentAvg < olderAvg ? 'decreasing' : 'stable';

    res.status(200).json({
      status: 'success',
      data: {
        analytics: {
          totalDays: uniqueDays,
          totalHours,
          averageDailyHours,
          subjectBreakdown,
          dailyProgress: dailyProgressArray,
          weeklyTrend
        }
      }
    });
  } catch (error) {
    console.error('Get study analytics error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Get today's study hours
const getTodayStudyHours = async (req, res) => {
  try {
    const today = new Date();
    const { startOfDay, endOfDay } = getDayRange(today);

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
      },
      _count: {
        id: true
      }
    });

    res.status(200).json({
      status: 'success',
      data: {
        todayStudyHours: todayStudyLogs._sum.hoursStudied || 0,
        todaySessions: todayStudyLogs._count.id || 0
      }
    });
  } catch (error) {
    console.error('Get today study hours error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Update study log
const updateStudyLog = async (req, res) => {
  try {
    const { id } = req.params;
    const { subjectId, topicId, date, hoursStudied, notes } = req.body;

    // Check if study log belongs to user
    const existingLog = await prisma.studyLog.findFirst({
      where: { id, userId: req.user.id }
    });

    if (!existingLog) {
      return res.status(404).json({
        status: 'error',
        message: 'Study log not found'
      });
    }

    // Verify subject belongs to user (if changed)
    if (subjectId && subjectId !== existingLog.subjectId) {
      const subject = await prisma.subject.findFirst({
        where: {
          id: subjectId,
          userId: req.user.id
        }
      });

      if (!subject) {
        return res.status(404).json({
          status: 'error',
          message: 'Subject not found'
        });
      }
    }

    const updatedLog = await prisma.studyLog.update({
      where: { id },
      data: {
        ...(subjectId && { subjectId }),
        ...(topicId !== undefined && { topicId }),
        ...(date && { date: new Date(date) }),
        ...(hoursStudied && { hoursStudied }),
        ...(notes !== undefined && { notes })
      },
      include: {
        subject: {
          select: {
            id: true,
            subjectName: true,
            subjectCode: true
          }
        },
        topic: {
          select: {
            id: true,
            topicName: true
          }
        }
      }
    });

    res.status(200).json({
      status: 'success',
      message: 'Study log updated successfully',
      data: {
        studyLog: updatedLog
      }
    });
  } catch (error) {
    console.error('Update study log error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Delete study log
const deleteStudyLog = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if study log belongs to user
    const existingLog = await prisma.studyLog.findFirst({
      where: { id, userId: req.user.id }
    });

    if (!existingLog) {
      return res.status(404).json({
        status: 'error',
        message: 'Study log not found'
      });
    }

    await prisma.studyLog.delete({
      where: { id }
    });

    res.status(200).json({
      status: 'success',
      message: 'Study log deleted successfully'
    });
  } catch (error) {
    console.error('Delete study log error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

module.exports = {
  getStudyLogs,
  createStudyLog,
  getStudyAnalytics,
  getTodayStudyHours,
  updateStudyLog,
  deleteStudyLog
};
