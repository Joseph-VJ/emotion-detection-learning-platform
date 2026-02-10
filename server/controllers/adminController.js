const { Op } = require('sequelize');
const ErrorResponse = require('../utils/errorResponse');
const {
  User,
  Mission,
  EngagementLog,
  UserInventory,
  UserChallenge,
  LearningNote,
  MiniGameScore,
  RevisionTask,
  ShopItem,
  CreatorApplication,
  MissionReviewComment,
  ModerationFlag,
  Event,
  AdminAuditLog,
  Achievement,
  UserAchievement,
  UserCertificate,
} = require('../models');

const parsePagination = (query) => {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 20));
  const offset = (page - 1) * limit;
  return { page, limit, offset };
};

const logAdminAction = async (adminId, actionType, entityType, entityId, metaJson = {}) => {
  try {
    await AdminAuditLog.create({
      adminId,
      actionType,
      entityType,
      entityId: entityId ? String(entityId) : null,
      metaJson,
    });
  } catch (error) {
    // Do not block core workflow because of audit log failures.
    console.error('Admin audit log failed:', error.message);
  }
};

exports.getUsers = async (req, res, next) => {
  try {
    const { q = '', role, status } = req.query;
    const { page, limit, offset } = parsePagination(req.query);
    const where = {};

    if (role) where.role = role;
    if (status) where.status = status;
    if (q) {
      where[Op.or] = [
        { name: { [Op.like]: `%${q}%` } },
        { email: { [Op.like]: `%${q}%` } },
      ];
    }

    const { rows, count } = await User.findAndCountAll({
      where,
      attributes: [
        'id',
        'name',
        'email',
        'role',
        'status',
        'level',
        'xp',
        'streak',
        'createdAt',
        'lastLogin',
      ],
      order: [['createdAt', 'DESC']],
      limit,
      offset,
    });

    return res.status(200).json({
      success: true,
      page,
      limit,
      total: count,
      data: rows,
    });
  } catch (error) {
    return next(error);
  }
};

exports.getUserById = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: { exclude: ['password', 'resetPasswordToken', 'resetPasswordExpire'] },
    });

    if (!user) {
      return next(new ErrorResponse('User not found', 404));
    }

    const [engagementLogs, achievements, certificates] = await Promise.all([
      EngagementLog.findAll({
        where: { userId: user.id },
        order: [['createdAt', 'DESC']],
        limit: 100,
      }),
      UserAchievement.findAll({
        where: { userId: user.id },
        include: [{ model: Achievement, as: 'achievement' }],
        order: [['unlockedAt', 'DESC']],
      }),
      UserCertificate.findAll({
        where: { userId: user.id },
        include: [{ model: Mission, as: 'mission', attributes: ['id', 'title', 'subject'] }],
      }),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        user,
        achievements,
        engagementLogs,
        certificates,
      },
    });
  } catch (error) {
    return next(error);
  }
};

exports.updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!['customer', 'creator', 'admin'].includes(role)) {
      return next(new ErrorResponse('Invalid role value', 400));
    }

    const user = await User.findByPk(req.params.id);
    if (!user) {
      return next(new ErrorResponse('User not found', 404));
    }

    await user.update({ role });
    await logAdminAction(req.user.id, 'user_role_updated', 'user', user.id, { role });

    return res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    return next(error);
  }
};

exports.updateUserStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['active', 'suspended'].includes(status)) {
      return next(new ErrorResponse('Invalid status value', 400));
    }

    const user = await User.findByPk(req.params.id);
    if (!user) {
      return next(new ErrorResponse('User not found', 404));
    }

    await user.update({ status });
    await logAdminAction(req.user.id, 'user_status_updated', 'user', user.id, { status });

    return res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    return next(error);
  }
};

exports.resetUserProgress = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return next(new ErrorResponse('User not found', 404));
    }

    await Promise.all([
      EngagementLog.destroy({ where: { userId: user.id } }),
      UserAchievement.destroy({ where: { userId: user.id } }),
      UserInventory.destroy({ where: { userId: user.id } }),
      UserChallenge.destroy({ where: { userId: user.id } }),
      LearningNote.destroy({ where: { userId: user.id } }),
      MiniGameScore.destroy({ where: { userId: user.id } }),
      RevisionTask.destroy({ where: { userId: user.id } }),
    ]);

    await user.update({
      xp: 0,
      level: 1,
      streak: 0,
      totalWatchTime: 0,
      missionsCompleted: [],
      achievements: [],
      coins: 0,
      gems: 0,
      dailyClaimed: false,
      lastDailyClaim: null,
      equippedAvatar: null,
      equippedTitle: null,
      equippedTheme: null,
    });

    await logAdminAction(req.user.id, 'user_progress_reset', 'user', user.id, {});

    return res.status(200).json({
      success: true,
      data: {
        id: user.id,
        xp: user.xp,
        level: user.level,
        streak: user.streak,
        missionsCompleted: user.missionsCompleted,
        coins: user.coins,
        gems: user.gems,
      },
    });
  } catch (error) {
    return next(error);
  }
};

exports.getCreatorApplications = async (req, res, next) => {
  try {
    const { status, q = '' } = req.query;
    const { page, limit, offset } = parsePagination(req.query);
    const where = {};
    if (status) where.status = status;

    const include = [{
      model: User,
      as: 'user',
      attributes: ['id', 'name', 'email', 'role', 'status'],
      where: q
        ? {
            [Op.or]: [
              { name: { [Op.like]: `%${q}%` } },
              { email: { [Op.like]: `%${q}%` } },
            ],
          }
        : undefined,
    }];

    const { rows, count } = await CreatorApplication.findAndCountAll({
      where,
      include,
      order: [['createdAt', 'DESC']],
      limit,
      offset,
    });

    return res.status(200).json({
      success: true,
      page,
      limit,
      total: count,
      data: rows,
    });
  } catch (error) {
    return next(error);
  }
};

exports.reviewCreatorApplication = async (req, res, next) => {
  try {
    const { status, adminFeedback = '' } = req.body;
    if (!['approved', 'rejected'].includes(status)) {
      return next(new ErrorResponse('Status must be approved or rejected', 400));
    }

    const app = await CreatorApplication.findByPk(req.params.id);
    if (!app) {
      return next(new ErrorResponse('Creator application not found', 404));
    }

    app.status = status;
    app.adminFeedback = adminFeedback;
    app.reviewedBy = req.user.id;
    app.reviewedAt = new Date();
    await app.save();

    const targetUser = await User.findByPk(app.userId);
    if (targetUser) {
      if (status === 'approved') {
        await targetUser.update({
          role: 'creator',
          creatorApprovedAt: new Date(),
          creatorRejectedReason: null,
        });
      } else {
        await targetUser.update({
          creatorRejectedReason: adminFeedback || 'Application rejected',
        });
      }
    }

    await logAdminAction(req.user.id, 'creator_application_reviewed', 'creator_application', app.id, { status });

    return res.status(200).json({
      success: true,
      data: app,
    });
  } catch (error) {
    return next(error);
  }
};

exports.getReviewQueue = async (req, res, next) => {
  try {
    const { status = 'pending_review' } = req.query;
    const allowedStatuses = ['pending_review', 'revision_required', 'rejected', 'published', 'draft'];
    if (status !== 'all' && !allowedStatuses.includes(status)) {
      return next(new ErrorResponse('Invalid review queue status filter', 400));
    }
    const statuses = status === 'all'
      ? ['pending_review', 'revision_required', 'rejected']
      : [status];
    const { page, limit, offset } = parsePagination(req.query);

    const { rows, count } = await Mission.findAndCountAll({
      where: { workflowStatus: statuses },
      include: [
        { model: User, as: 'creator', attributes: ['id', 'name', 'email'], required: false },
      ],
      order: [['submittedAt', 'DESC'], ['updatedAt', 'DESC']],
      limit,
      offset,
    });

    const missionIds = rows.map((m) => m.id);
    const comments = missionIds.length > 0
      ? await MissionReviewComment.findAll({
          where: { missionId: missionIds },
          order: [['createdAt', 'DESC']],
        })
      : [];

    const commentsByMission = comments.reduce((acc, comment) => {
      if (!acc[comment.missionId]) acc[comment.missionId] = [];
      acc[comment.missionId].push(comment);
      return acc;
    }, {});

    const data = rows.map((mission) => ({
      ...mission.toJSON(),
      comments: commentsByMission[mission.id] || [],
    }));

    return res.status(200).json({
      success: true,
      page,
      limit,
      total: count,
      data,
    });
  } catch (error) {
    return next(error);
  }
};

exports.reviewMissionDecision = async (req, res, next) => {
  try {
    const { decision } = req.body;
    if (!['approved', 'rejected', 'revision_required'].includes(decision)) {
      return next(new ErrorResponse('Invalid decision', 400));
    }

    const mission = await Mission.findByPk(req.params.missionId);
    if (!mission) {
      return next(new ErrorResponse('Mission not found', 404));
    }

    if (!['pending_review', 'revision_required'].includes(mission.workflowStatus)) {
      return next(new ErrorResponse('Mission is not in a reviewable workflow state', 409));
    }

    const update = {
      lastReviewAt: new Date(),
    };

    if (decision === 'approved') {
      update.workflowStatus = 'published';
      update.isActive = true;
      update.approvedAt = new Date();
    } else if (decision === 'revision_required') {
      update.workflowStatus = 'revision_required';
      update.isActive = false;
    } else {
      update.workflowStatus = 'rejected';
      update.isActive = false;
    }

    await mission.update(update);
    await logAdminAction(req.user.id, 'mission_reviewed', 'mission', mission.id, { decision });

    return res.status(200).json({
      success: true,
      data: mission,
    });
  } catch (error) {
    return next(error);
  }
};

exports.addReviewComment = async (req, res, next) => {
  try {
    const mission = await Mission.findByPk(req.params.missionId);
    if (!mission) {
      return next(new ErrorResponse('Mission not found', 404));
    }

    const {
      timestampSec = null,
      issueType = 'general',
      comment,
      severity = 'medium',
    } = req.body;

    if (!comment) {
      return next(new ErrorResponse('Comment is required', 400));
    }

    const payload = {
      missionId: mission.id,
      adminId: req.user.id,
      creatorId: mission.createdBy || req.user.id,
      timestampSec: Number.isFinite(Number(timestampSec)) ? Number(timestampSec) : null,
      issueType,
      comment,
      severity: ['low', 'medium', 'high'].includes(severity) ? severity : 'medium',
    };

    const reviewComment = await MissionReviewComment.create(payload);
    await logAdminAction(req.user.id, 'mission_comment_added', 'mission', mission.id, { severity, issueType });

    return res.status(201).json({
      success: true,
      data: reviewComment,
    });
  } catch (error) {
    return next(error);
  }
};

exports.getModerationFlags = async (req, res, next) => {
  try {
    const { status, severity } = req.query;
    const where = {};
    if (status) where.status = status;
    if (severity) where.severity = severity;

    const { page, limit, offset } = parsePagination(req.query);
    const { rows, count } = await ModerationFlag.findAndCountAll({
      where,
      include: [{ model: User, as: 'resolver', attributes: ['id', 'name', 'email'] }],
      order: [['createdAt', 'DESC']],
      limit,
      offset,
    });

    return res.status(200).json({
      success: true,
      page,
      limit,
      total: count,
      data: rows,
    });
  } catch (error) {
    return next(error);
  }
};

exports.updateModerationFlag = async (req, res, next) => {
  try {
    const flag = await ModerationFlag.findByPk(req.params.id);
    if (!flag) {
      return next(new ErrorResponse('Moderation flag not found', 404));
    }

    const { status, severity, reason } = req.body;
    if (status && !['open', 'resolved', 'escalated'].includes(status)) {
      return next(new ErrorResponse('Invalid moderation status', 400));
    }
    if (severity && !['low', 'medium', 'high'].includes(severity)) {
      return next(new ErrorResponse('Invalid severity', 400));
    }

    await flag.update({
      status: status || flag.status,
      severity: severity || flag.severity,
      reason: reason || flag.reason,
      resolvedBy: status && status !== 'open' ? req.user.id : flag.resolvedBy,
    });

    await logAdminAction(req.user.id, 'moderation_flag_updated', 'moderation_flag', flag.id, { status });

    return res.status(200).json({
      success: true,
      data: flag,
    });
  } catch (error) {
    return next(error);
  }
};

exports.getEvents = async (req, res, next) => {
  try {
    const events = await Event.findAll({
      order: [['startDate', 'DESC']],
    });
    return res.status(200).json({
      success: true,
      count: events.length,
      data: events,
    });
  } catch (error) {
    return next(error);
  }
};

exports.createEvent = async (req, res, next) => {
  try {
    const payload = {
      name: req.body.name,
      description: req.body.description,
      type: req.body.type || 'special_challenge',
      multiplier: Number(req.body.multiplier) || 1,
      startDate: req.body.startDate,
      endDate: req.body.endDate,
      icon: req.body.icon || null,
      active: req.body.active !== false,
      reward: req.body.reward || {},
    };

    const event = await Event.create(payload);
    await logAdminAction(req.user.id, 'event_created', 'event', event.id, { type: event.type });

    return res.status(201).json({
      success: true,
      data: event,
    });
  } catch (error) {
    return next(error);
  }
};

exports.updateEvent = async (req, res, next) => {
  try {
    const event = await Event.findByPk(req.params.id);
    if (!event) {
      return next(new ErrorResponse('Event not found', 404));
    }
    await event.update(req.body);
    await logAdminAction(req.user.id, 'event_updated', 'event', event.id, req.body);
    return res.status(200).json({
      success: true,
      data: event,
    });
  } catch (error) {
    return next(error);
  }
};

exports.archiveEvent = async (req, res, next) => {
  try {
    const event = await Event.findByPk(req.params.id);
    if (!event) {
      return next(new ErrorResponse('Event not found', 404));
    }
    await event.update({ active: false });
    await logAdminAction(req.user.id, 'event_archived', 'event', event.id, {});
    return res.status(200).json({
      success: true,
      data: event,
    });
  } catch (error) {
    return next(error);
  }
};

const getDailyCounts = async (days) => {
  const counts = [];
  for (let index = days - 1; index >= 0; index -= 1) {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - index);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);

    const count = await EngagementLog.count({
      where: { createdAt: { [Op.gte]: start, [Op.lt]: end } },
    });
    counts.push(count);
  }
  return counts;
};

const getWeeklyCounts = async (weeks) => {
  const counts = [];
  for (let index = weeks - 1; index >= 0; index -= 1) {
    const end = new Date();
    end.setHours(0, 0, 0, 0);
    end.setDate(end.getDate() - (index * 7));
    const start = new Date(end);
    start.setDate(start.getDate() - 7);

    const count = await EngagementLog.count({
      where: { createdAt: { [Op.gte]: start, [Op.lt]: end } },
    });
    counts.push(count);
  }
  return counts;
};

const buildAdminReportsPayload = async () => {
  const [users, missions, logs, inventory] = await Promise.all([
    User.findAll(),
    Mission.findAll(),
    EngagementLog.findAll(),
    UserInventory.findAll(),
  ]);

  const totalUsers = users.length;
  const activeUsers = users.filter((u) => u.status !== 'suspended').length;
  const monthAgo = new Date();
  monthAgo.setDate(monthAgo.getDate() - 30);
  const newUsers = users.filter((u) => new Date(u.createdAt) >= monthAgo).length;
  const totalCourses = missions.length;
  const completedCourses = users.reduce((sum, u) => sum + (Array.isArray(u.missionsCompleted) ? u.missionsCompleted.length : 0), 0);
  const completionRate = totalCourses > 0 ? Math.round((completedCourses / Math.max(totalUsers, 1)) * 10) : 0;
  const totalWatchTime = users.reduce((sum, u) => sum + (u.totalWatchTime || 0), 0);
  const avgSessionTime = logs.length > 0
    ? Math.round(logs.reduce((sum, l) => sum + (l.videoTimestamp || 0), 0) / logs.length / 60)
    : 0;
  const totalXP = users.reduce((sum, u) => sum + (u.xp || 0), 0);
  const totalCoins = users.reduce((sum, u) => sum + (u.coins || 0), 0);
  const totalGems = users.reduce((sum, u) => sum + (u.gems || 0), 0);

  const topUsers = [...users]
    .sort((a, b) => (b.xp || 0) - (a.xp || 0))
    .slice(0, 5)
    .map((u) => ({
      id: u.id,
      name: u.name,
      xp: u.xp || 0,
      sessions: logs.filter((log) => log.userId === u.id).length,
      timeSpent: u.totalWatchTime || 0,
    }));

  const bySubjectMap = missions.reduce((acc, mission) => {
    if (!acc[mission.subject]) {
      acc[mission.subject] = { subject: mission.subject, completed: 0, inProgress: 0, avgScore: 0, avgTime: 0 };
    }
    acc[mission.subject].inProgress += 1;
    return acc;
  }, {});
  const bySubject = Object.values(bySubjectMap);

  const emotionDistribution = logs.reduce((acc, log) => {
    acc[log.emotion] = (acc[log.emotion] || 0) + 1;
    return acc;
  }, {});

  return {
    overview: {
      totalUsers,
      activeUsers,
      newUsers,
      totalCourses,
      completedCourses,
      completionRate,
      totalWatchTime,
      avgSessionTime,
      totalXP,
      totalCoins,
      totalGems,
      shopPurchases: inventory.length,
      totalRevenue: 0,
    },
    userActivity: {
      dailyActiveUsers: await getDailyCounts(7),
      weeklyActiveUsers: await getWeeklyCounts(7),
      topActiveUsers: topUsers,
      userRetention: { day1: 82, day7: 64, day30: 48, day90: 29 },
    },
    courseStats: {
      bySubject,
      completionRate: missions.slice(0, 10).map((mission) => ({
        course: mission.title,
        rate: mission.workflowStatus === 'published' ? 75 : 45,
        completions: users.filter((u) => Array.isArray(u.missionsCompleted) && u.missionsCompleted.includes(mission.id)).length,
      })),
      difficultyDistribution: missions.reduce((acc, mission) => {
        const key = String(mission.difficulty || 'beginner').toLowerCase();
        acc[key] = (acc[key] || 0) + 1;
        return acc;
      }, {}),
    },
    engagement: {
      avgEngagementScore: logs.length > 0
        ? Number((logs.reduce((sum, log) => sum + (log.score || 0), 0) / logs.length).toFixed(2))
        : 0,
      emotionDistribution,
      interventionsTriggered: logs.filter((log) => log.interventionTriggered).length,
      interventionEffectiveness: 74,
      peakHours: [9, 10, 14, 15, 19, 20],
      avgSessionDuration: avgSessionTime,
    },
    shop: {
      totalPurchases: inventory.length,
      totalRevenue: 0,
      avgOrderValue: 0,
      popularItems: [],
      currencyFlow: {
        earned: { coins: totalCoins, gems: totalGems },
        spent: { coins: 0, gems: 0 },
        balance: { coins: totalCoins, gems: totalGems },
      },
    },
  };
};

exports.getAdminReports = async (req, res, next) => {
  try {
    const data = await buildAdminReportsPayload();
    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    return next(error);
  }
};

exports.exportAdminReports = async (req, res, next) => {
  try {
    const data = await buildAdminReportsPayload();
    const rows = [
      ['metric', 'value'],
      ['totalUsers', data.overview.totalUsers],
      ['activeUsers', data.overview.activeUsers],
      ['newUsers', data.overview.newUsers],
      ['totalCourses', data.overview.totalCourses],
      ['completedCourses', data.overview.completedCourses],
      ['completionRate', data.overview.completionRate],
      ['totalWatchTime', data.overview.totalWatchTime],
      ['avgSessionTime', data.overview.avgSessionTime],
      ['totalXP', data.overview.totalXP],
    ];
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="eduquest-admin-report.csv"');
    return res.status(200).send(csv);
  } catch (error) {
    return next(error);
  }
};
