const { PrismaClient } = require('@prisma/client');
const { getDayRange } = require('../utils/helpers');

const prisma = new PrismaClient();

// Get focus sessions
const getFocusSessions = async (req, res) => {
  try {
    const { period = '7', subjectId } = req.query;
    const days = parseInt(period);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const whereClause = {
      userId: req.user.id,
      completedAt: {
        gte: startDate
      }
    };

    if (subjectId) {
      whereClause.subjectId = subjectId;
    }

    const focusSessions = await prisma.focusSession.findMany({
      where: whereClause,
      include: {
        subject: {
          select: {
            id: true,
            subjectName: true,
            subjectCode: true
          }
        }
      },
      orderBy: { completedAt: 'desc' }
    });

    res.status(200).json({
      status: 'success',
      data: {
        focusSessions
      }
    });
  } catch (error) {
    console.error('Get focus sessions error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Create focus session
const createFocusSession = async (req, res) => {
  try {
    const { mode, duration, breakDuration, subjectId } = req.body;

    // Verify subject belongs to user (if provided)
    if (subjectId) {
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

    const focusSession = await prisma.focusSession.create({
      data: {
        mode: mode || 'POMODORO',
        duration,
        breakDuration,
        subjectId,
        userId: req.user.id,
        completedAt: new Date()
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

    res.status(201).json({
      status: 'success',
      message: 'Focus session recorded successfully',
      data: {
        focusSession
      }
    });
  } catch (error) {
    console.error('Create focus session error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Get focus session analytics
const getFocusSessionAnalytics = async (req, res) => {
  try {
    const { period = '7' } = req.query;
    const days = parseInt(period);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const focusSessions = await prisma.focusSession.findMany({
      where: {
        userId: req.user.id,
        completedAt: {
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

    if (focusSessions.length === 0) {
      return res.status(200).json({
        status: 'success',
        data: {
          analytics: {
            totalSessions: 0,
            totalMinutes: 0,
            totalHours: 0,
            averageSessionLength: 0,
            modeBreakdown: {},
            subjectBreakdown: {},
            dailyProgress: [],
            productivityTrend: 'insufficient_data'
          }
        }
      });
    }

    // Calculate totals and averages
    const totalSessions = focusSessions.length;
    const totalMinutes = focusSessions.reduce((sum, session) => sum + session.duration, 0);
    const totalHours = Math.round((totalMinutes / 60) * 10) / 10;
    const averageSessionLength = Math.round((totalMinutes / totalSessions) * 10) / 10;

    // Mode breakdown
    const modeBreakdown = focusSessions.reduce((acc, session) => {
      acc[session.mode] = (acc[session.mode] || 0) + 1;
      return acc;
    }, {});

    // Subject breakdown
    const subjectBreakdown = focusSessions.reduce((acc, session) => {
      if (session.subject) {
        const subjectName = session.subject.subjectName;
        if (!acc[subjectName]) {
          acc[subjectName] = {
            subjectId: session.subject.id,
            subjectCode: session.subject.subjectCode,
            sessions: 0,
            minutes: 0
          };
        }
        acc[subjectName].sessions += 1;
        acc[subjectName].minutes += session.duration;
      }
      return acc;
    }, {});

    // Daily progress
    const dailyProgress = focusSessions.reduce((acc, session) => {
      const dateStr = session.completedAt.toISOString().split('T')[0];
      if (!acc[dateStr]) {
        acc[dateStr] = {
          date: dateStr,
          sessions: 0,
          minutes: 0
        };
      }
      acc[dateStr].sessions += 1;
      acc[dateStr].minutes += session.duration;
      return acc;
    }, {});

    const dailyProgressArray = Object.values(dailyProgress).sort((a, b) => 
      new Date(a.date) - new Date(b.date)
    );

    // Productivity trend
    const recentSessions = focusSessions.slice(-10);
    const olderSessions = focusSessions.slice(-20, -10);

    const recentAvg = recentSessions.length > 0 
      ? recentSessions.reduce((sum, session) => sum + session.duration, 0) / recentSessions.length 
      : 0;
    const olderAvg = olderSessions.length > 0 
      ? olderSessions.reduce((sum, session) => sum + session.duration, 0) / olderSessions.length 
      : recentAvg;

    const productivityTrend = recentAvg > olderAvg ? 'increasing' : 
                              recentAvg < olderAvg ? 'decreasing' : 'stable';

    res.status(200).json({
      status: 'success',
      data: {
        analytics: {
          totalSessions,
          totalMinutes,
          totalHours,
          averageSessionLength,
          modeBreakdown,
          subjectBreakdown,
          dailyProgress: dailyProgressArray,
          productivityTrend
        }
      }
    });
  } catch (error) {
    console.error('Get focus session analytics error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Get today's focus sessions
const getTodayFocusSessions = async (req, res) => {
  try {
    const today = new Date();
    const { startOfDay, endOfDay } = getDayRange(today);

    const todaySessions = await prisma.focusSession.findMany({
      where: {
        userId: req.user.id,
        completedAt: {
          gte: startOfDay,
          lte: endOfDay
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
      },
      orderBy: { completedAt: 'desc' }
    });

    const totalMinutes = todaySessions.reduce((sum, session) => sum + session.duration, 0);
    const totalHours = Math.round((totalMinutes / 60) * 10) / 10;

    res.status(200).json({
      status: 'success',
      data: {
        todaySessions,
        totalSessions: todaySessions.length,
        totalMinutes,
        totalHours
      }
    });
  } catch (error) {
    console.error('Get today focus sessions error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

module.exports = {
  getFocusSessions,
  createFocusSession,
  getFocusSessionAnalytics,
  getTodayFocusSessions
};
