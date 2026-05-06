const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Get all goals for a user
const getGoals = async (req, res) => {
  try {
    const { type, status } = req.query;
    
    const whereClause = { userId: req.user.id };
    
    if (type) whereClause.type = type;
    if (status) whereClause.status = status;

    const goals = await prisma.goal.findMany({
      where: whereClause,
      orderBy: [
        { deadline: 'asc' },
        { createdAt: 'desc' }
      ]
    });

    res.status(200).json({
      status: 'success',
      data: {
        goals
      }
    });
  } catch (error) {
    console.error('Get goals error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Get goal by ID
const getGoalById = async (req, res) => {
  try {
    const { id } = req.params;

    const goal = await prisma.goal.findFirst({
      where: {
        id,
        userId: req.user.id
      }
    });

    if (!goal) {
      return res.status(404).json({
        status: 'error',
        message: 'Goal not found'
      });
    }

    res.status(200).json({
      status: 'success',
      data: {
        goal
      }
    });
  } catch (error) {
    console.error('Get goal error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Create goal
const createGoal = async (req, res) => {
  try {
    const { title, targetValue, type, deadline } = req.body;

    const goal = await prisma.goal.create({
      data: {
        title,
        targetValue,
        type,
        deadline: new Date(deadline),
        userId: req.user.id
      }
    });

    res.status(201).json({
      status: 'success',
      message: 'Goal created successfully',
      data: {
        goal
      }
    });
  } catch (error) {
    console.error('Create goal error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Update goal
const updateGoal = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, targetValue, achievedValue, type, deadline, status } = req.body;

    // Check if goal belongs to user
    const existingGoal = await prisma.goal.findFirst({
      where: { id, userId: req.user.id }
    });

    if (!existingGoal) {
      return res.status(404).json({
        status: 'error',
        message: 'Goal not found'
      });
    }

    const updatedGoal = await prisma.goal.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(targetValue && { targetValue }),
        ...(achievedValue !== undefined && { achievedValue }),
        ...(type && { type }),
        ...(deadline && { deadline: new Date(deadline) }),
        ...(status && { status })
      }
    });

    res.status(200).json({
      status: 'success',
      message: 'Goal updated successfully',
      data: {
        goal: updatedGoal
      }
    });
  } catch (error) {
    console.error('Update goal error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Delete goal
const deleteGoal = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if goal belongs to user
    const existingGoal = await prisma.goal.findFirst({
      where: { id, userId: req.user.id }
    });

    if (!existingGoal) {
      return res.status(404).json({
        status: 'error',
        message: 'Goal not found'
      });
    }

    await prisma.goal.delete({
      where: { id }
    });

    res.status(200).json({
      status: 'success',
      message: 'Goal deleted successfully'
    });
  } catch (error) {
    console.error('Delete goal error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Update goal progress
const updateGoalProgress = async (req, res) => {
  try {
    const { id } = req.params;
    const { achievedValue } = req.body;

    // Check if goal belongs to user
    const existingGoal = await prisma.goal.findFirst({
      where: { id, userId: req.user.id }
    });

    if (!existingGoal) {
      return res.status(404).json({
        status: 'error',
        message: 'Goal not found'
      });
    }

    const updatedGoal = await prisma.goal.update({
      where: { id },
      data: {
        achievedValue,
        status: achievedValue >= existingGoal.targetValue ? 'COMPLETED' : 'IN_PROGRESS'
      }
    });

    res.status(200).json({
      status: 'success',
      message: 'Goal progress updated successfully',
      data: {
        goal: updatedGoal
      }
    });
  } catch (error) {
    console.error('Update goal progress error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

module.exports = {
  getGoals,
  getGoalById,
  createGoal,
  updateGoal,
  deleteGoal,
  updateGoalProgress
};
