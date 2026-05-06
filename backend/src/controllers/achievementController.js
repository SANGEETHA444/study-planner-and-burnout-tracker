const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Get all achievements
const getAchievements = async (req, res) => {
  try {
    const achievements = await prisma.achievement.findMany({
      orderBy: { xpReward: 'desc' }
    });

    res.status(200).json({
      status: 'success',
      data: {
        achievements
      }
    });
  } catch (error) {
    console.error('Get achievements error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Get user achievements
const getUserAchievements = async (req, res) => {
  try {
    const userAchievements = await prisma.userAchievement.findMany({
      where: { userId: req.user.id },
      include: {
        achievement: {
          select: {
            id: true,
            name: true,
            description: true,
            icon: true,
            xpReward: true
          }
        }
      },
      orderBy: { earnedAt: 'desc' }
    });

    res.status(200).json({
      status: 'success',
      data: {
        userAchievements
      }
    });
  } catch (error) {
    console.error('Get user achievements error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Award achievement
const awardAchievement = async (req, res) => {
  try {
    const { achievementId } = req.params;

    // Check if achievement exists
    const achievement = await prisma.achievement.findUnique({
      where: { id: achievementId }
    });

    if (!achievement) {
      return res.status(404).json({
        status: 'error',
        message: 'Achievement not found'
      });
    }

    // Check if user already has this achievement
    const existingUserAchievement = await prisma.userAchievement.findFirst({
      where: {
        userId: req.user.id,
        achievementId
      }
    });

    if (existingUserAchievement) {
      return res.status(400).json({
        status: 'error',
        message: 'User already has this achievement'
      });
    }

    // Award achievement
    const userAchievement = await prisma.userAchievement.create({
      data: {
        userId: req.user.id,
        achievementId
      },
      include: {
        achievement: {
          select: {
            id: true,
            name: true,
            description: true,
            icon: true,
            xpReward: true
          }
        }
      }
    });

    // Update user's total XP
    await prisma.user.update({
      where: { id: req.user.id },
      data: {
        totalXP: {
          increment: achievement.xpReward
        }
      }
    });

    res.status(201).json({
      status: 'success',
      message: 'Achievement awarded successfully',
      data: {
        userAchievement
      }
    });
  } catch (error) {
    console.error('Award achievement error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

module.exports = {
  getAchievements,
  getUserAchievements,
  awardAchievement
};
