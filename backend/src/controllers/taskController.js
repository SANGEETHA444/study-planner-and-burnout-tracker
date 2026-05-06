const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Get all tasks for a user
const getTasks = async (req, res) => {
  try {
    const { status, category, priority, dueDate } = req.query;
    
    const whereClause = { userId: req.user.id };
    
    if (status) whereClause.status = status;
    if (category) whereClause.category = category;
    if (priority) whereClause.priority = priority;
    if (dueDate) {
      const date = new Date(dueDate);
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      whereClause.dueDate = {
        gte: startOfDay,
        lte: endOfDay
      };
    }

    const tasks = await prisma.task.findMany({
      where: whereClause,
      orderBy: [
        { priority: 'desc' },
        { dueDate: 'asc' },
        { createdAt: 'desc' }
      ]
    });

    res.status(200).json({
      status: 'success',
      data: {
        tasks
      }
    });
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Get task by ID
const getTaskById = async (req, res) => {
  try {
    const { id } = req.params;

    const task = await prisma.task.findFirst({
      where: {
        id,
        userId: req.user.id
      }
    });

    if (!task) {
      return res.status(404).json({
        status: 'error',
        message: 'Task not found'
      });
    }

    res.status(200).json({
      status: 'success',
      data: {
        task
      }
    });
  } catch (error) {
    console.error('Get task error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Create task
const createTask = async (req, res) => {
  try {
    const { title, description, dueDate, priority, category } = req.body;

    const task = await prisma.task.create({
      data: {
        title,
        description,
        dueDate: new Date(dueDate),
        priority: priority || 'MEDIUM',
        category: category || 'ASSIGNMENT',
        userId: req.user.id
      }
    });

    res.status(201).json({
      status: 'success',
      message: 'Task created successfully',
      data: {
        task
      }
    });
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Update task
const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, dueDate, priority, category, status } = req.body;

    // Check if task belongs to user
    const existingTask = await prisma.task.findFirst({
      where: { id, userId: req.user.id }
    });

    if (!existingTask) {
      return res.status(404).json({
        status: 'error',
        message: 'Task not found'
      });
    }

    const updatedTask = await prisma.task.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(description !== undefined && { description }),
        ...(dueDate && { dueDate: new Date(dueDate) }),
        ...(priority && { priority }),
        ...(category && { category }),
        ...(status && { status })
      }
    });

    res.status(200).json({
      status: 'success',
      message: 'Task updated successfully',
      data: {
        task: updatedTask
      }
    });
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Delete task
const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if task belongs to user
    const existingTask = await prisma.task.findFirst({
      where: { id, userId: req.user.id }
    });

    if (!existingTask) {
      return res.status(404).json({
        status: 'error',
        message: 'Task not found'
      });
    }

    await prisma.task.delete({
      where: { id }
    });

    res.status(200).json({
      status: 'success',
      message: 'Task deleted successfully'
    });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Get overdue tasks
const getOverdueTasks = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(23, 59, 59, 999);

    const overdueTasks = await prisma.task.findMany({
      where: {
        userId: req.user.id,
        status: 'PENDING',
        dueDate: {
          lt: today
        }
      },
      orderBy: [
        { priority: 'desc' },
        { dueDate: 'asc' }
      ]
    });

    res.status(200).json({
      status: 'success',
      data: {
        tasks: overdueTasks
      }
    });
  } catch (error) {
    console.error('Get overdue tasks error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Get tasks due today
const getTodayTasks = async (req, res) => {
  try {
    const today = new Date();
    const startOfDay = new Date(today);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(today);
    endOfDay.setHours(23, 59, 59, 999);

    const todayTasks = await prisma.task.findMany({
      where: {
        userId: req.user.id,
        dueDate: {
          gte: startOfDay,
          lte: endOfDay
        }
      },
      orderBy: [
        { priority: 'desc' },
        { dueDate: 'asc' }
      ]
    });

    res.status(200).json({
      status: 'success',
      data: {
        tasks: todayTasks
      }
    });
  } catch (error) {
    console.error('Get today tasks error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  getOverdueTasks,
  getTodayTasks
};
