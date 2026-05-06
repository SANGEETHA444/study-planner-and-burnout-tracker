const { PrismaClient } = require('@prisma/client');
const { hashPassword } = require('../utils/helpers');

const prisma = new PrismaClient();

// Update user profile
const updateProfile = async (req, res) => {
  try {
    const {
      fullName,
      course,
      department,
      yearSemester,
      preferredStudyHours,
      sleepGoal,
      dailyStudyGoal
    } = req.body;

    const updatedUser = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        ...(fullName && { fullName }),
        ...(course && { course }),
        ...(department && { department }),
        ...(yearSemester && { yearSemester }),
        ...(preferredStudyHours && { preferredStudyHours }),
        ...(sleepGoal && { sleepGoal }),
        ...(dailyStudyGoal && { dailyStudyGoal })
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        course: true,
        department: true,
        yearSemester: true,
        preferredStudyHours: true,
        sleepGoal: true,
        dailyStudyGoal: true,
        studyStreak: true,
        habitStreak: true,
        focusStreak: true,
        totalXP: true,
        createdAt: true,
        updatedAt: true
      }
    });

    res.status(200).json({
      status: 'success',
      message: 'Profile updated successfully',
      data: {
        user: updatedUser
      }
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Change password
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        status: 'error',
        message: 'Current password and new password are required'
      });
    }

    // Get user with password
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { password: true }
    });

    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found'
      });
    }

    // Verify current password
    const { comparePassword } = require('../utils/helpers');
    const isCurrentPasswordValid = await comparePassword(currentPassword, user.password);

    if (!isCurrentPasswordValid) {
      return res.status(400).json({
        status: 'error',
        message: 'Current password is incorrect'
      });
    }

    // Hash new password
    const hashedNewPassword = await hashPassword(newPassword);

    // Update password
    await prisma.user.update({
      where: { id: req.user.id },
      data: { password: hashedNewPassword }
    });

    res.status(200).json({
      status: 'success',
      message: 'Password changed successfully'
    });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Get user statistics
const getUserStats = async (req, res) => {
  try {
    const userId = req.user.id;
    const today = new Date();
    
    // Get today's study hours
    const { startOfDay, endOfDay } = require('../utils/helpers').getDayRange(today);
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

    // Get pending tasks
    const pendingTasks = await prisma.task.count({
      where: {
        userId,
        status: 'PENDING',
        dueDate: {
          gte: startOfDay
        }
      }
    });

    // Get completed tasks today
    const completedTasksToday = await prisma.task.count({
      where: {
        userId,
        status: 'COMPLETED',
        updatedAt: {
          gte: startOfDay,
          lte: endOfDay
        }
      }
    });

    // Get total subjects
    const totalSubjects = await prisma.subject.count({
      where: { userId }
    });

    // Get active goals
    const activeGoals = await prisma.goal.count({
      where: {
        userId,
        status: 'PENDING',
        deadline: {
          gte: today
        }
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

    res.status(200).json({
      status: 'success',
      data: {
        todayStudyHours: todayStudyLogs._sum.hoursStudied || 0,
        pendingTasks,
        completedTasksToday,
        totalSubjects,
        activeGoals,
        focusSessionsToday,
        latestMoodLog,
        latestWellnessLog,
        upcomingExams
      }
    });
  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

module.exports = {
  updateProfile,
  changePassword,
  getUserStats
};
