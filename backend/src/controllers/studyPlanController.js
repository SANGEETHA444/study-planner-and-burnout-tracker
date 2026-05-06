const { PrismaClient } = require('@prisma/client');
const { getDayRange, getWeekRange } = require('../utils/helpers');

const prisma = new PrismaClient();

// Get study plans
const getStudyPlans = async (req, res) => {
  try {
    const { startDate, endDate, status } = req.query;
    
    const whereClause = { userId: req.user.id };
    
    if (status) whereClause.status = status;
    if (startDate && endDate) {
      whereClause.date = {
        gte: new Date(startDate),
        lte: new Date(endDate)
      };
    } else if (startDate) {
      whereClause.date = {
        gte: new Date(startDate)
      };
    }

    const studyPlans = await prisma.studyPlan.findMany({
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
      orderBy: [
        { date: 'asc' },
        { startTime: 'asc' }
      ]
    });

    res.status(200).json({
      status: 'success',
      data: {
        studyPlans
      }
    });
  } catch (error) {
    console.error('Get study plans error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Create study plan
const createStudyPlan = async (req, res) => {
  try {
    const { title, subject, subjectId, topicId, date, startTime, endTime, type } = req.body;

    let finalSubjectId = subjectId;

    // If subject is provided as string, create or find the subject
    if (subject && !subjectId) {
      let subjectRecord = await prisma.subject.findFirst({
        where: {
          subjectName: subject,
          userId: req.user.id
        }
      });

      if (!subjectRecord) {
        // Create new subject if it doesn't exist
        subjectRecord = await prisma.subject.create({
          data: {
            subjectName: subject,
            subjectCode: subject.substring(0, 3).toUpperCase(),
            userId: req.user.id
          }
        });
      }

      finalSubjectId = subjectRecord.id;
    }

    // Verify subject belongs to user (if subjectId is provided)
    if (finalSubjectId) {
      const subjectRecord = await prisma.subject.findFirst({
        where: {
          id: finalSubjectId,
          userId: req.user.id
        }
      });

      if (!subjectRecord) {
        return res.status(404).json({
          status: 'error',
          message: 'Subject not found'
        });
      }
    }

    // Verify topic belongs to subject (if provided)
    if (topicId) {
      const topic = await prisma.topic.findFirst({
        where: {
          id: topicId,
          subjectId: finalSubjectId
        }
      });

      if (!topic) {
        return res.status(404).json({
          status: 'error',
          message: 'Topic not found for this subject'
        });
      }
    }

    const studyPlan = await prisma.studyPlan.create({
      data: {
        title,
        subjectId: finalSubjectId,
        topicId,
        date: new Date(date),
        startTime,
        endTime,
        type: type || 'STUDY',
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
      message: 'Study plan created successfully',
      data: {
        studyPlan
      }
    });
  } catch (error) {
    console.error('Create study plan error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Update study plan
const updateStudyPlan = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, subjectId, topicId, date, startTime, endTime, type, status } = req.body;

    // Check if study plan belongs to user
    const existingPlan = await prisma.studyPlan.findFirst({
      where: { id, userId: req.user.id }
    });

    if (!existingPlan) {
      return res.status(404).json({
        status: 'error',
        message: 'Study plan not found'
      });
    }

    // Verify subject belongs to user (if changed)
    if (subjectId && subjectId !== existingPlan.subjectId) {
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

    const updatedPlan = await prisma.studyPlan.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(subjectId && { subjectId }),
        ...(topicId !== undefined && { topicId }),
        ...(date && { date: new Date(date) }),
        ...(startTime && { startTime }),
        ...(endTime && { endTime }),
        ...(type && { type }),
        ...(status && { status })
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
      message: 'Study plan updated successfully',
      data: {
        studyPlan: updatedPlan
      }
    });
  } catch (error) {
    console.error('Update study plan error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Delete study plan
const deleteStudyPlan = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if study plan belongs to user
    const existingPlan = await prisma.studyPlan.findFirst({
      where: { id, userId: req.user.id }
    });

    if (!existingPlan) {
      return res.status(404).json({
        status: 'error',
        message: 'Study plan not found'
      });
    }

    await prisma.studyPlan.delete({
      where: { id }
    });

    res.status(200).json({
      status: 'success',
      message: 'Study plan deleted successfully'
    });
  } catch (error) {
    console.error('Delete study plan error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Get today's study plans
const getTodayStudyPlans = async (req, res) => {
  try {
    const today = new Date();
    const { startOfDay, endOfDay } = getDayRange(today);

    const todayPlans = await prisma.studyPlan.findMany({
      where: {
        userId: req.user.id,
        date: {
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
        },
        topic: {
          select: {
            id: true,
            topicName: true
          }
        }
      },
      orderBy: [
        { startTime: 'asc' }
      ]
    });

    res.status(200).json({
      status: 'success',
      data: {
        studyPlans: todayPlans
      }
    });
  } catch (error) {
    console.error('Get today study plans error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Get week's study plans
const getWeekStudyPlans = async (req, res) => {
  try {
    const { startOfWeek, endOfWeek } = getWeekRange();

    const weekPlans = await prisma.studyPlan.findMany({
      where: {
        userId: req.user.id,
        date: {
          gte: startOfWeek,
          lte: endOfWeek
        }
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
      },
      orderBy: [
        { date: 'asc' },
        { startTime: 'asc' }
      ]
    });

    res.status(200).json({
      status: 'success',
      data: {
        studyPlans: weekPlans
      }
    });
  } catch (error) {
    console.error('Get week study plans error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

module.exports = {
  getStudyPlans,
  createStudyPlan,
  updateStudyPlan,
  deleteStudyPlan,
  getTodayStudyPlans,
  getWeekStudyPlans
};
