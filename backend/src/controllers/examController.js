const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Get all exams for a user
const getExams = async (req, res) => {
  try {
    const { status, subjectId } = req.query;
    
    const whereClause = { userId: req.user.id };
    
    if (subjectId) whereClause.subjectId = subjectId;

    const exams = await prisma.exam.findMany({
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
      orderBy: { examDate: 'asc' }
    });

    res.status(200).json({
      status: 'success',
      data: {
        exams
      }
    });
  } catch (error) {
    console.error('Get exams error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Get exam by ID
const getExamById = async (req, res) => {
  try {
    const { id } = req.params;

    const exam = await prisma.exam.findFirst({
      where: {
        id,
        userId: req.user.id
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

    if (!exam) {
      return res.status(404).json({
        status: 'error',
        message: 'Exam not found'
      });
    }

    res.status(200).json({
      status: 'success',
      data: {
        exam
      }
    });
  } catch (error) {
    console.error('Get exam error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Create exam
const createExam = async (req, res) => {
  try {
    const { examName, subjectId, examDate, importance } = req.body;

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

    const exam = await prisma.exam.create({
      data: {
        examName,
        subjectId,
        examDate: new Date(examDate),
        importance: importance || 'MEDIUM',
        userId: req.user.id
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
      message: 'Exam created successfully',
      data: {
        exam
      }
    });
  } catch (error) {
    console.error('Create exam error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Update exam
const updateExam = async (req, res) => {
  try {
    const { id } = req.params;
    const { examName, subjectId, examDate, importance, preparationStatus } = req.body;

    // Check if exam belongs to user
    const existingExam = await prisma.exam.findFirst({
      where: { id, userId: req.user.id }
    });

    if (!existingExam) {
      return res.status(404).json({
        status: 'error',
        message: 'Exam not found'
      });
    }

    // Verify subject belongs to user (if changed)
    if (subjectId && subjectId !== existingExam.subjectId) {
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

    const updatedExam = await prisma.exam.update({
      where: { id },
      data: {
        ...(examName && { examName }),
        ...(subjectId !== undefined && { subjectId }),
        ...(examDate && { examDate: new Date(examDate) }),
        ...(importance && { importance }),
        ...(preparationStatus !== undefined && { preparationStatus })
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

    res.status(200).json({
      status: 'success',
      message: 'Exam updated successfully',
      data: {
        exam: updatedExam
      }
    });
  } catch (error) {
    console.error('Update exam error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Delete exam
const deleteExam = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if exam belongs to user
    const existingExam = await prisma.exam.findFirst({
      where: { id, userId: req.user.id }
    });

    if (!existingExam) {
      return res.status(404).json({
        status: 'error',
        message: 'Exam not found'
      });
    }

    await prisma.exam.delete({
      where: { id }
    });

    res.status(200).json({
      status: 'success',
      message: 'Exam deleted successfully'
    });
  } catch (error) {
    console.error('Delete exam error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Get upcoming exams
const getUpcomingExams = async (req, res) => {
  try {
    const today = new Date();
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(today.getDate() + 30);

    const upcomingExams = await prisma.exam.findMany({
      where: {
        userId: req.user.id,
        examDate: {
          gte: today,
          lte: thirtyDaysFromNow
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
      orderBy: { examDate: 'asc' }
    });

    // Calculate days left for each exam
    const examsWithDaysLeft = upcomingExams.map(exam => {
      const daysLeft = Math.ceil((exam.examDate - today) / (1000 * 60 * 60 * 24));
      return {
        ...exam,
        daysLeft: Math.max(0, daysLeft)
      };
    });

    res.status(200).json({
      status: 'success',
      data: {
        exams: examsWithDaysLeft
      }
    });
  } catch (error) {
    console.error('Get upcoming exams error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

module.exports = {
  getExams,
  getExamById,
  createExam,
  updateExam,
  deleteExam,
  getUpcomingExams
};
