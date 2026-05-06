const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Get all resources for a user
const getResources = async (req, res) => {
  try {
    const { type, subjectId, tags } = req.query;
    
    const whereClause = { userId: req.user.id };
    
    if (type) whereClause.type = type;
    if (subjectId) whereClause.subjectId = subjectId;
    if (tags) {
      const tagArray = Array.isArray(tags) ? tags : [tags];
      whereClause.tags = {
        hasSome: tagArray
      };
    }

    const resources = await prisma.resource.findMany({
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
      orderBy: { createdAt: 'desc' }
    });

    res.status(200).json({
      status: 'success',
      data: {
        resources
      }
    });
  } catch (error) {
    console.error('Get resources error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Get resource by ID
const getResourceById = async (req, res) => {
  try {
    const { id } = req.params;

    const resource = await prisma.resource.findFirst({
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

    if (!resource) {
      return res.status(404).json({
        status: 'error',
        message: 'Resource not found'
      });
    }

    res.status(200).json({
      status: 'success',
      data: {
        resource
      }
    });
  } catch (error) {
    console.error('Get resource error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Create resource
const createResource = async (req, res) => {
  try {
    const { title, subjectId, type, contentOrUrl, tags } = req.body;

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

    const resource = await prisma.resource.create({
      data: {
        title,
        subjectId,
        type: type || 'NOTE',
        contentOrUrl,
        tags: tags || [],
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
      message: 'Resource created successfully',
      data: {
        resource
      }
    });
  } catch (error) {
    console.error('Create resource error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Update resource
const updateResource = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, subjectId, type, contentOrUrl, tags } = req.body;

    // Check if resource belongs to user
    const existingResource = await prisma.resource.findFirst({
      where: { id, userId: req.user.id }
    });

    if (!existingResource) {
      return res.status(404).json({
        status: 'error',
        message: 'Resource not found'
      });
    }

    // Verify subject belongs to user (if changed)
    if (subjectId && subjectId !== existingResource.subjectId) {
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

    const updatedResource = await prisma.resource.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(subjectId !== undefined && { subjectId }),
        ...(type && { type }),
        ...(contentOrUrl && { contentOrUrl }),
        ...(tags !== undefined && { tags })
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
      message: 'Resource updated successfully',
      data: {
        resource: updatedResource
      }
    });
  } catch (error) {
    console.error('Update resource error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Delete resource
const deleteResource = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if resource belongs to user
    const existingResource = await prisma.resource.findFirst({
      where: { id, userId: req.user.id }
    });

    if (!existingResource) {
      return res.status(404).json({
        status: 'error',
        message: 'Resource not found'
      });
    }

    await prisma.resource.delete({
      where: { id }
    });

    res.status(200).json({
      status: 'success',
      message: 'Resource deleted successfully'
    });
  } catch (error) {
    console.error('Delete resource error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Get all tags for a user
const getResourceTags = async (req, res) => {
  try {
    const resources = await prisma.resource.findMany({
      where: { userId: req.user.id },
      select: { tags: true }
    });

    const allTags = resources.reduce((acc, resource) => {
      resource.tags.forEach(tag => {
        if (!acc.includes(tag)) {
          acc.push(tag);
        }
      });
      return acc;
    }, []);

    res.status(200).json({
      status: 'success',
      data: {
        tags: allTags
      }
    });
  } catch (error) {
    console.error('Get resource tags error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

module.exports = {
  getResources,
  getResourceById,
  createResource,
  updateResource,
  deleteResource,
  getResourceTags
};
