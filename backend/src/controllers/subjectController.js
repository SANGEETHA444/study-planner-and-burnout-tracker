const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Get all subjects for a user
const getSubjects = async (req, res) => {
  try {
    const subjects = await prisma.subject.findMany({
      where: { userId: req.user.id },
      include: {
        topics: {
          select: {
            id: true,
            topicName: true,
            difficulty: true,
            priority: true,
            status: true,
            estimatedHours: true
          }
        },
        _count: {
          select: {
            topics: true,
            studyLogs: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.status(200).json({
      status: 'success',
      data: {
        subjects
      }
    });
  } catch (error) {
    console.error('Get subjects error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Get subject by ID
const getSubjectById = async (req, res) => {
  try {
    const { id } = req.params;

    const subject = await prisma.subject.findFirst({
      where: {
        id,
        userId: req.user.id
      },
      include: {
        topics: {
          orderBy: { createdAt: 'asc' }
        },
        studyLogs: {
          orderBy: { date: 'desc' },
          take: 10
        }
      }
    });

    if (!subject) {
      return res.status(404).json({
        status: 'error',
        message: 'Subject not found'
      });
    }

    res.status(200).json({
      status: 'success',
      data: {
        subject
      }
    });
  } catch (error) {
    console.error('Get subject error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Create subject
const createSubject = async (req, res) => {
  try {
    const { subjectName, subjectCode, examDate } = req.body;

    const subject = await prisma.subject.create({
      data: {
        subjectName,
        subjectCode,
        examDate: examDate ? new Date(examDate) : null,
        userId: req.user.id
      },
      include: {
        topics: true
      }
    });

    res.status(201).json({
      status: 'success',
      message: 'Subject created successfully',
      data: {
        subject
      }
    });
  } catch (error) {
    console.error('Create subject error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Update subject
const updateSubject = async (req, res) => {
  try {
    const { id } = req.params;
    const { subjectName, subjectCode, examDate } = req.body;

    // Check if subject belongs to user
    const existingSubject = await prisma.subject.findFirst({
      where: { id, userId: req.user.id }
    });

    if (!existingSubject) {
      return res.status(404).json({
        status: 'error',
        message: 'Subject not found'
      });
    }

    const updatedSubject = await prisma.subject.update({
      where: { id },
      data: {
        ...(subjectName && { subjectName }),
        ...(subjectCode !== undefined && { subjectCode }),
        ...(examDate !== undefined && { examDate: examDate ? new Date(examDate) : null })
      },
      include: {
        topics: true
      }
    });

    res.status(200).json({
      status: 'success',
      message: 'Subject updated successfully',
      data: {
        subject: updatedSubject
      }
    });
  } catch (error) {
    console.error('Update subject error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Delete subject
const deleteSubject = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if subject belongs to user
    const existingSubject = await prisma.subject.findFirst({
      where: { id, userId: req.user.id }
    });

    if (!existingSubject) {
      return res.status(404).json({
        status: 'error',
        message: 'Subject not found'
      });
    }

    await prisma.subject.delete({
      where: { id }
    });

    res.status(200).json({
      status: 'success',
      message: 'Subject deleted successfully'
    });
  } catch (error) {
    console.error('Delete subject error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Create topic for a subject
const createTopic = async (req, res) => {
  try {
    const { subjectId } = req.params;
    const { topicName, difficulty, priority, estimatedHours } = req.body;

    // Check if subject belongs to user
    const subject = await prisma.subject.findFirst({
      where: { id: subjectId, userId: req.user.id }
    });

    if (!subject) {
      return res.status(404).json({
        status: 'error',
        message: 'Subject not found'
      });
    }

    const topic = await prisma.topic.create({
      data: {
        topicName,
        difficulty: difficulty || 'MEDIUM',
        priority: priority || 'MEDIUM',
        estimatedHours: estimatedHours || 1.0,
        subjectId
      }
    });

    res.status(201).json({
      status: 'success',
      message: 'Topic created successfully',
      data: {
        topic
      }
    });
  } catch (error) {
    console.error('Create topic error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Update topic
const updateTopic = async (req, res) => {
  try {
    const { id } = req.params;
    const { topicName, difficulty, priority, status, estimatedHours } = req.body;

    // Check if topic belongs to user's subject
    const topic = await prisma.topic.findFirst({
      where: {
        id,
        subject: {
          userId: req.user.id
        }
      }
    });

    if (!topic) {
      return res.status(404).json({
        status: 'error',
        message: 'Topic not found'
      });
    }

    const updatedTopic = await prisma.topic.update({
      where: { id },
      data: {
        ...(topicName && { topicName }),
        ...(difficulty && { difficulty }),
        ...(priority && { priority }),
        ...(status && { status }),
        ...(estimatedHours && { estimatedHours })
      }
    });

    res.status(200).json({
      status: 'success',
      message: 'Topic updated successfully',
      data: {
        topic: updatedTopic
      }
    });
  } catch (error) {
    console.error('Update topic error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Delete topic
const deleteTopic = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if topic belongs to user's subject
    const topic = await prisma.topic.findFirst({
      where: {
        id,
        subject: {
          userId: req.user.id
        }
      }
    });

    if (!topic) {
      return res.status(404).json({
        status: 'error',
        message: 'Topic not found'
      });
    }

    await prisma.topic.delete({
      where: { id }
    });

    res.status(200).json({
      status: 'success',
      message: 'Topic deleted successfully'
    });
  } catch (error) {
    console.error('Delete topic error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

module.exports = {
  getSubjects,
  getSubjectById,
  createSubject,
  updateSubject,
  deleteSubject,
  createTopic,
  updateTopic,
  deleteTopic
};
