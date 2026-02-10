const { v4: uuidv4 } = require('uuid');
const ErrorResponse = require('../utils/errorResponse');
const {
  Mission,
  EngagementLog,
  CreatorApplication,
  MissionReviewComment,
  User,
} = require('../models');

/**
 * Upload video and create mission
 * @route   POST /api/creator/upload
 * @access  Private (Creator, Admin)
 */
exports.uploadVideo = async (req, res, next) => {
  try {
    if (!req.file) {
      return next(new ErrorResponse('Please upload a video file', 400));
    }

    return res.status(200).json({
      success: true,
      data: {
        filename: req.file.filename,
        originalName: req.file.originalname,
        path: `/uploads/videos/${req.file.filename}`,
        size: req.file.size,
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * Submit creator application
 * @route   POST /api/creator/application
 * @access  Private (Customer)
 */
exports.submitCreatorApplication = async (req, res, next) => {
  try {
    if (req.user.role !== 'customer' && req.user.role !== 'student') {
      return next(new ErrorResponse('Only customer accounts can submit creator applications', 403));
    }

    const { portfolioUrl, linkedinUrl, primaryStack, bio } = req.body;
    if (!portfolioUrl || !primaryStack || !bio) {
      return next(new ErrorResponse('portfolioUrl, primaryStack, and bio are required', 400));
    }

    const existing = await CreatorApplication.findOne({
      where: {
        userId: req.user.id,
        status: 'pending',
      },
      order: [['createdAt', 'DESC']],
    });
    if (existing) {
      return next(new ErrorResponse('You already have a pending creator application', 409));
    }

    const app = await CreatorApplication.create({
      userId: req.user.id,
      portfolioUrl,
      linkedinUrl: linkedinUrl || null,
      primaryStack,
      bio,
      status: 'pending',
    });

    return res.status(201).json({
      success: true,
      data: app,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * Get creator application status
 * @route   GET /api/creator/application
 * @access  Private
 */
exports.getCreatorApplication = async (req, res, next) => {
  try {
    const targetUserId = req.user.role === 'admin' && req.query.userId
      ? req.query.userId
      : req.user.id;

    const app = await CreatorApplication.findOne({
      where: { userId: targetUserId },
      order: [['createdAt', 'DESC']],
    });

    return res.status(200).json({
      success: true,
      data: app || null,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * Create a new mission
 * @route   POST /api/creator/missions
 * @access  Private (Creator, Admin)
 */
exports.createMission = async (req, res, next) => {
  try {
    const {
      title,
      description,
      subject,
      difficulty,
      videoUrl,
      duration,
      xpReward,
      prerequisites,
      zone,
      isBossMission,
      workflowStatus,
    } = req.body;

    if (!title || !description || !subject || !videoUrl || !duration) {
      return next(new ErrorResponse('Please provide all required fields', 400));
    }

    const parsedDuration = parseInt(duration, 10);
    const parsedXpReward = parseInt(xpReward, 10);
    if (Number.isNaN(parsedDuration) || parsedDuration <= 0) {
      return next(new ErrorResponse('Duration must be a positive number', 400));
    }

    const mission = await Mission.create({
      id: uuidv4(),
      title,
      description,
      subject,
      difficulty: difficulty || 'Beginner',
      videoUrl,
      duration: parsedDuration,
      xpReward: Number.isNaN(parsedXpReward) ? 100 : parsedXpReward,
      prerequisites: Array.isArray(prerequisites) ? prerequisites : [],
      zone: zone || 'forest',
      isBossMission: !!isBossMission,
      positionX: 0,
      positionY: 0,
      secretPath: false,
      isActive: req.user.role === 'admin',
      workflowStatus: workflowStatus
        || (req.user.role === 'admin' ? 'published' : 'draft'),
      createdBy: req.user.id,
    });

    return res.status(201).json({
      success: true,
      data: mission,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * Get all missions created by current user (or all for admin)
 * @route   GET /api/creator/missions
 * @access  Private (Creator, Admin)
 */
exports.getMyMissions = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status = 'all', workflowStatus } = req.query;
    const where = req.user.role === 'admin' ? {} : { createdBy: req.user.id };

    if (status === 'active') where.isActive = true;
    else if (status === 'inactive') where.isActive = false;
    if (workflowStatus) where.workflowStatus = workflowStatus;

    const safeLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const safePage = Math.max(1, parseInt(page, 10) || 1);

    const missions = await Mission.findAll({
      where,
      order: [['updatedAt', 'DESC']],
      limit: safeLimit,
      offset: (safePage - 1) * safeLimit,
    });

    const count = await Mission.count({ where });

    return res.status(200).json({
      success: true,
      count: missions.length,
      total: count,
      data: missions,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * Update a mission
 * @route   PUT /api/creator/missions/:id
 * @access  Private (Creator, Admin)
 */
exports.updateMission = async (req, res, next) => {
  try {
    const mission = await Mission.findByPk(req.params.id);
    if (!mission) {
      return next(new ErrorResponse('Mission not found', 404));
    }

    if (req.user.role !== 'admin' && mission.createdBy !== req.user.id) {
      return next(new ErrorResponse('Not authorized to update this mission', 403));
    }

    const {
      title,
      description,
      subject,
      difficulty,
      videoUrl,
      duration,
      xpReward,
      prerequisites,
      zone,
      isBossMission,
      isActive,
      workflowStatus,
    } = req.body;

    const updateData = {};
    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (subject !== undefined) updateData.subject = subject;
    if (difficulty !== undefined) updateData.difficulty = difficulty;
    if (videoUrl !== undefined) updateData.videoUrl = videoUrl;

    if (duration !== undefined) {
      const parsed = parseInt(duration, 10);
      if (!Number.isNaN(parsed) && parsed > 0) updateData.duration = parsed;
    }
    if (xpReward !== undefined) {
      const parsed = parseInt(xpReward, 10);
      if (!Number.isNaN(parsed) && parsed >= 0) updateData.xpReward = parsed;
    }
    if (prerequisites !== undefined) updateData.prerequisites = prerequisites;
    if (zone !== undefined) updateData.zone = zone;
    if (isBossMission !== undefined) updateData.isBossMission = !!isBossMission;
    if (isActive !== undefined) updateData.isActive = !!isActive;
    if (workflowStatus !== undefined) updateData.workflowStatus = workflowStatus;

    await mission.update(updateData);

    return res.status(200).json({
      success: true,
      data: mission,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * Delete a mission
 * @route   DELETE /api/creator/missions/:id
 * @access  Private (Creator, Admin)
 */
exports.deleteMission = async (req, res, next) => {
  try {
    const mission = await Mission.findByPk(req.params.id);
    if (!mission) {
      return next(new ErrorResponse('Mission not found', 404));
    }

    if (req.user.role !== 'admin' && mission.createdBy !== req.user.id) {
      return next(new ErrorResponse('Not authorized to delete this mission', 403));
    }

    await mission.destroy();
    return res.status(200).json({
      success: true,
      data: {},
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * Submit mission for admin review
 * @route   POST /api/creator/missions/:id/submit-review
 * @access  Private (Creator, Admin)
 */
exports.submitMissionForReview = async (req, res, next) => {
  try {
    const mission = await Mission.findByPk(req.params.id);
    if (!mission) {
      return next(new ErrorResponse('Mission not found', 404));
    }
    if (req.user.role !== 'admin' && mission.createdBy !== req.user.id) {
      return next(new ErrorResponse('Not authorized to submit this mission', 403));
    }

    await mission.update({
      workflowStatus: 'pending_review',
      submittedAt: new Date(),
      isActive: false,
    });

    return res.status(200).json({
      success: true,
      data: mission,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * Get creator submissions by workflow status
 * @route   GET /api/creator/submissions
 * @access  Private (Creator, Admin)
 */
exports.getMySubmissions = async (req, res, next) => {
  try {
    const { status = 'all', page = 1, limit = 20 } = req.query;
    const where = req.user.role === 'admin' ? {} : { createdBy: req.user.id };
    if (status !== 'all') where.workflowStatus = status;

    const safeLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const safePage = Math.max(1, parseInt(page, 10) || 1);

    const submissions = await Mission.findAll({
      where,
      include: [{ model: User, as: 'creator', attributes: ['id', 'name', 'email'], required: false }],
      order: [['updatedAt', 'DESC']],
      limit: safeLimit,
      offset: (safePage - 1) * safeLimit,
    });

    return res.status(200).json({
      success: true,
      count: submissions.length,
      data: submissions,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * Get submission feedback
 * @route   GET /api/creator/submissions/:id/feedback
 * @access  Private (Creator, Admin)
 */
exports.getSubmissionFeedback = async (req, res, next) => {
  try {
    const mission = await Mission.findByPk(req.params.id);
    if (!mission) {
      return next(new ErrorResponse('Submission not found', 404));
    }
    if (req.user.role !== 'admin' && mission.createdBy !== req.user.id) {
      return next(new ErrorResponse('Not authorized to access this submission', 403));
    }

    const comments = await MissionReviewComment.findAll({
      where: { missionId: mission.id },
      order: [['createdAt', 'DESC']],
    });

    return res.status(200).json({
      success: true,
      data: {
        mission,
        comments,
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * Resubmit mission after revisions
 * @route   POST /api/creator/submissions/:id/resubmit
 * @access  Private (Creator, Admin)
 */
exports.resubmitSubmission = async (req, res, next) => {
  try {
    const mission = await Mission.findByPk(req.params.id);
    if (!mission) {
      return next(new ErrorResponse('Submission not found', 404));
    }
    if (req.user.role !== 'admin' && mission.createdBy !== req.user.id) {
      return next(new ErrorResponse('Not authorized to resubmit this mission', 403));
    }

    const allowed = ['revision_required', 'rejected', 'draft'];
    if (!allowed.includes(mission.workflowStatus) && req.user.role !== 'admin') {
      return next(new ErrorResponse('Only draft/revision-required/rejected submissions can be resubmitted', 409));
    }

    const allowedFields = [
      'title',
      'description',
      'subject',
      'difficulty',
      'videoUrl',
      'duration',
      'xpReward',
      'prerequisites',
      'zone',
      'isBossMission',
    ];
    const updatePayload = {};
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) updatePayload[key] = req.body[key];
    }

    updatePayload.workflowStatus = 'pending_review';
    updatePayload.submittedAt = new Date();
    updatePayload.lastReviewAt = null;
    updatePayload.isActive = false;

    await mission.update(updatePayload);

    return res.status(200).json({
      success: true,
      data: mission,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * Get analytics for creator content
 * @route   GET /api/creator/analytics
 * @access  Private (Creator, Admin)
 */
exports.getMyAnalytics = async (req, res, next) => {
  try {
    const where = req.user.role === 'admin' ? {} : { createdBy: req.user.id };
    const missions = await Mission.findAll({ where });
    const missionIds = missions.map((m) => m.id);

    if (missionIds.length === 0) {
      return res.status(200).json({
        success: true,
        data: {
          totalMissions: 0,
          totalViews: 0,
          totalStudents: 0,
          avgCompletion: 0,
          emotionCounts: {},
          recentActivity: [],
        },
      });
    }

    const engagementLogs = await EngagementLog.findAll({
      where: { missionId: missionIds },
      order: [['createdAt', 'DESC']],
    });

    const totalViews = engagementLogs.length;
    const totalStudents = new Set(engagementLogs.map((log) => log.userId)).size;
    const avgCompletion = missions.length > 0
      ? missions.reduce((sum, mission) => sum + (mission.xpReward || 0), 0) / missions.length
      : 0;
    const emotionCounts = {};
    engagementLogs.forEach((log) => {
      emotionCounts[log.emotion || 'unknown'] = (emotionCounts[log.emotion || 'unknown'] || 0) + 1;
    });

    return res.status(200).json({
      success: true,
      data: {
        totalMissions: missions.length,
        totalViews,
        totalStudents,
        avgCompletion,
        emotionCounts,
        recentActivity: engagementLogs.slice(0, 20),
      },
    });
  } catch (error) {
    return next(error);
  }
};
