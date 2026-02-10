const { Op, fn, col } = require('sequelize');
const ErrorResponse = require('../utils/errorResponse');
const {
  LearningPlan,
  Mission,
  EngagementLog,
  RevisionTask,
  StudyRoom,
  StudyRoomMember,
  UserCertificate,
  User,
} = require('../models');

const NEGATIVE_EMOTIONS = ['sad', 'angry', 'fear', 'disgust'];

const escapePdfText = (text = '') =>
  String(text)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');

const buildSimplePdf = (lines) => {
  let stream = 'BT\n/F1 16 Tf\n50 760 Td\n';
  lines.forEach((line, idx) => {
    if (idx > 0) stream += '0 -24 Td\n';
    stream += `(${escapePdfText(line)}) Tj\n`;
  });
  stream += 'ET';

  const objects = [];
  objects[1] = '<< /Type /Catalog /Pages 2 0 R >>';
  objects[2] = '<< /Type /Pages /Kids [3 0 R] /Count 1 >>';
  objects[3] =
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>';
  objects[4] = `<< /Length ${Buffer.byteLength(stream, 'utf8')} >>\nstream\n${stream}\nendstream`;
  objects[5] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>';

  let pdf = '%PDF-1.4\n';
  const offsets = [0];

  for (let i = 1; i <= 5; i += 1) {
    offsets[i] = Buffer.byteLength(pdf, 'utf8');
    pdf += `${i} 0 obj\n${objects[i]}\nendobj\n`;
  }

  const xrefOffset = Buffer.byteLength(pdf, 'utf8');
  pdf += 'xref\n0 6\n0000000000 65535 f \n';

  for (let i = 1; i <= 5; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }

  pdf += `trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return Buffer.from(pdf, 'utf8');
};

const generatePlanTemplate = ({ goalType, weeklyMinutes, targetSubjects = [], missions = [] }) => {
  const safeMinutes = Number.isFinite(weeklyMinutes) && weeklyMinutes > 0 ? weeklyMinutes : 180;
  const sessionCount = Math.max(3, Math.ceil(safeMinutes / 45));
  const preferred = targetSubjects.length > 0 ? targetSubjects : [...new Set(missions.map((m) => m.subject).filter(Boolean))];
  const focusSubjects = preferred.length > 0 ? preferred : ['Computer Science'];
  const perSessionMinutes = Math.max(30, Math.floor(safeMinutes / sessionCount));

  return {
    goalType,
    weeklyMinutes: safeMinutes,
    sessionsPerWeek: sessionCount,
    sessionMinutes: perSessionMinutes,
    focusSubjects,
    milestones: focusSubjects.slice(0, 4).map((subject, index) => ({
      week: index + 1,
      subject,
      target: `Complete at least 1 ${subject} mission with >= 70% focus score`,
    })),
    recommendations: [
      'Use Session Replay after each mission to review low-focus moments.',
      'Complete at least 2 Revision Lab tasks per week.',
      'Join one Study Room session each week for collaborative learning.',
    ],
  };
};

const ensureUserCertificates = async (userId) => {
  const user = await User.findByPk(userId);
  if (!user) return [];

  const completedMissionIds = Array.isArray(user.missionsCompleted) ? user.missionsCompleted : [];
  if (completedMissionIds.length === 0) return [];

  const existing = await UserCertificate.findAll({
    where: { userId },
    attributes: ['missionId'],
  });
  const existingMissionSet = new Set(existing.map((item) => item.missionId));

  const now = new Date();
  const candidates = completedMissionIds.filter((missionId) => !existingMissionSet.has(missionId));
  if (candidates.length === 0) return [];

  const missions = await Mission.findAll({
    where: { id: candidates },
    attributes: ['id', 'title', 'subject'],
  });

  const byMissionId = new Map(missions.map((m) => [m.id, m]));
  const created = [];

  for (const missionId of candidates) {
    const mission = byMissionId.get(missionId);
    if (!mission) continue;
    const code = `EDQ-${now.getFullYear()}-${mission.id.slice(0, 8).toUpperCase()}-${user.id.slice(0, 6).toUpperCase()}`;
    const cert = await UserCertificate.create({
      userId,
      missionId: mission.id,
      certificateCode: code,
      issuedAt: now,
      snapshotJson: {
        userName: user.name,
        missionTitle: mission.title,
        subject: mission.subject,
      },
    });
    created.push(cert);
  }

  return created;
};

exports.getLearningPlan = async (req, res, next) => {
  try {
    const plan = await LearningPlan.findOne({
      where: { userId: req.user.id, isActive: true },
    });

    if (!plan) {
      return res.status(200).json({
        success: true,
        data: null,
      });
    }

    return res.status(200).json({
      success: true,
      data: plan,
    });
  } catch (error) {
    return next(error);
  }
};

exports.upsertLearningPlan = async (req, res, next) => {
  try {
    const {
      goalType = 'skill_growth',
      weeklyMinutes = 180,
      targetSubjects = [],
      planJson = null,
    } = req.body;

    const missions = await Mission.findAll({
      where: { isActive: true },
      attributes: ['id', 'title', 'subject', 'difficulty'],
      limit: 30,
    });

    const generated = planJson || generatePlanTemplate({
      goalType,
      weeklyMinutes: Number(weeklyMinutes),
      targetSubjects: Array.isArray(targetSubjects) ? targetSubjects : [],
      missions,
    });

    await LearningPlan.upsert({
      userId: req.user.id,
      goalType,
      weeklyMinutes: Number(weeklyMinutes),
      targetSubjects: Array.isArray(targetSubjects) ? targetSubjects : [],
      planJson: generated,
      isActive: true,
    });

    const plan = await LearningPlan.findOne({
      where: { userId: req.user.id, isActive: true },
    });

    return res.status(200).json({
      success: true,
      data: plan,
    });
  } catch (error) {
    return next(error);
  }
};

exports.getSessionReplay = async (req, res, next) => {
  try {
    const mission = await Mission.findByPk(req.params.missionId);
    if (!mission) {
      return next(new ErrorResponse('Mission not found', 404));
    }

    const logs = await EngagementLog.findAll({
      where: {
        userId: req.user.id,
        missionId: req.params.missionId,
      },
      order: [['sessionId', 'ASC'], ['videoTimestamp', 'ASC'], ['createdAt', 'ASC']],
    });

    const grouped = logs.reduce((acc, log) => {
      if (!acc[log.sessionId]) acc[log.sessionId] = [];
      acc[log.sessionId].push({
        id: log.id,
        emotion: log.emotion,
        score: log.score,
        confidence: log.confidence,
        videoTimestamp: log.videoTimestamp,
        interventionTriggered: log.interventionTriggered,
        interventionType: log.interventionType,
        createdAt: log.createdAt,
      });
      return acc;
    }, {});

    const sessions = Object.entries(grouped).map(([sessionId, items]) => {
      const lowFocusMoments = items.filter((i) => i.score < 0.4).length;
      return {
        sessionId,
        startedAt: items[0]?.createdAt || null,
        endedAt: items[items.length - 1]?.createdAt || null,
        points: items.length,
        lowFocusMoments,
        averageScore: items.length > 0
          ? Number((items.reduce((sum, i) => sum + i.score, 0) / items.length).toFixed(3))
          : 0,
        timeline: items,
      };
    });

    const lowFocusEvents = logs.filter((log) => log.score < 0.4).map((log) => ({
      timestamp: log.videoTimestamp,
      emotion: log.emotion,
      score: log.score,
      interventionType: log.interventionType,
    }));

    return res.status(200).json({
      success: true,
      data: {
        mission: {
          id: mission.id,
          title: mission.title,
          subject: mission.subject,
          difficulty: mission.difficulty,
        },
        sessions,
        summary: {
          totalSessions: sessions.length,
          totalPoints: logs.length,
          lowFocusEvents: lowFocusEvents.length,
          lowFocusMoments: lowFocusEvents.slice(0, 20),
        },
      },
    });
  } catch (error) {
    return next(error);
  }
};

exports.generateRevisionTasks = async (req, res, next) => {
  try {
    const { missionId = null, limit = 8 } = req.body;
    const maxTasks = Math.min(Math.max(Number(limit) || 8, 1), 20);

    const where = {
      userId: req.user.id,
      [Op.or]: [
        { score: { [Op.lt]: 0.4 } },
        { emotion: { [Op.in]: NEGATIVE_EMOTIONS } },
      ],
    };
    if (missionId) where.missionId = missionId;

    const logs = await EngagementLog.findAll({
      where,
      include: [{ model: Mission, as: 'mission', attributes: ['id', 'title', 'subject'] }],
      order: [['score', 'ASC'], ['createdAt', 'DESC']],
      limit: maxTasks,
    });

    if (logs.length === 0) {
      return res.status(200).json({
        success: true,
        created: 0,
        data: [],
      });
    }

    const tasks = [];
    for (const log of logs) {
      const prompt = `Revisit "${log.mission?.title || 'this mission'}" at ${Math.floor(log.videoTimestamp)}s. Explain the concept in your own words and solve one practice example.`;
      const task = await RevisionTask.create({
        userId: req.user.id,
        missionId: log.missionId,
        sourceEmotion: log.emotion,
        sourceTimestamp: log.videoTimestamp || 0,
        prompt,
        status: 'todo',
      });
      tasks.push(task);
    }

    return res.status(201).json({
      success: true,
      created: tasks.length,
      data: tasks,
    });
  } catch (error) {
    return next(error);
  }
};

exports.getRevisionTasks = async (req, res, next) => {
  try {
    const { status } = req.query;
    const where = { userId: req.user.id };
    if (status) where.status = status;

    const tasks = await RevisionTask.findAll({
      where,
      include: [{ model: Mission, as: 'mission', attributes: ['id', 'title', 'subject', 'difficulty'] }],
      order: [['createdAt', 'DESC']],
    });

    return res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks,
    });
  } catch (error) {
    return next(error);
  }
};

exports.updateRevisionTask = async (req, res, next) => {
  try {
    const task = await RevisionTask.findByPk(req.params.id);
    if (!task || task.userId !== req.user.id) {
      return next(new ErrorResponse('Revision task not found', 404));
    }

    const { status } = req.body;
    if (!['todo', 'in_progress', 'done'].includes(status)) {
      return next(new ErrorResponse('Invalid task status', 400));
    }

    await task.update({ status });
    return res.status(200).json({
      success: true,
      data: task,
    });
  } catch (error) {
    return next(error);
  }
};

exports.getStudyRooms = async (req, res, next) => {
  try {
    const { status = 'active' } = req.query;
    const where = {};
    if (status) where.status = status;

    const rooms = await StudyRoom.findAll({
      where,
      include: [
        { model: User, as: 'host', attributes: ['id', 'name'] },
        { model: Mission, as: 'mission', attributes: ['id', 'title', 'subject'] },
        {
          model: StudyRoomMember,
          as: 'members',
          include: [{ model: User, as: 'user', attributes: ['id', 'name'] }],
        },
      ],
      order: [['createdAt', 'DESC']],
    });

    const data = rooms.map((room) => ({
      ...room.toJSON(),
      memberCount: room.members?.length || 0,
      isJoined: (room.members || []).some((member) => member.userId === req.user.id),
    }));

    return res.status(200).json({
      success: true,
      count: data.length,
      data,
    });
  } catch (error) {
    return next(error);
  }
};

exports.createStudyRoom = async (req, res, next) => {
  try {
    const {
      title,
      missionId,
      scheduledAt = null,
      capacity = 5,
    } = req.body;

    if (!title || !missionId) {
      return next(new ErrorResponse('title and missionId are required', 400));
    }

    const mission = await Mission.findByPk(missionId);
    if (!mission) {
      return next(new ErrorResponse('Mission not found', 404));
    }

    const room = await StudyRoom.create({
      hostUserId: req.user.id,
      title,
      missionId,
      scheduledAt,
      capacity: Math.max(2, Number(capacity) || 5),
      status: 'active',
    });

    await StudyRoomMember.create({
      studyRoomId: room.id,
      userId: req.user.id,
      role: 'host',
      joinedAt: new Date(),
    });

    return res.status(201).json({
      success: true,
      data: room,
    });
  } catch (error) {
    return next(error);
  }
};

exports.joinStudyRoom = async (req, res, next) => {
  try {
    const room = await StudyRoom.findByPk(req.params.id);
    if (!room || room.status !== 'active') {
      return next(new ErrorResponse('Study room not available', 404));
    }

    const existing = await StudyRoomMember.findOne({
      where: { studyRoomId: room.id, userId: req.user.id },
    });
    if (existing) {
      return res.status(200).json({
        success: true,
        data: existing,
        message: 'Already joined this room',
      });
    }

    const count = await StudyRoomMember.count({ where: { studyRoomId: room.id } });
    if (count >= room.capacity) {
      return next(new ErrorResponse('Study room is full', 409));
    }

    const membership = await StudyRoomMember.create({
      studyRoomId: room.id,
      userId: req.user.id,
      role: 'member',
      joinedAt: new Date(),
    });

    return res.status(201).json({
      success: true,
      data: membership,
    });
  } catch (error) {
    return next(error);
  }
};

exports.getCertificates = async (req, res, next) => {
  try {
    await ensureUserCertificates(req.user.id);
    const certificates = await UserCertificate.findAll({
      where: { userId: req.user.id },
      include: [{ model: Mission, as: 'mission', attributes: ['id', 'title', 'subject', 'difficulty'] }],
      order: [['issuedAt', 'DESC']],
    });

    return res.status(200).json({
      success: true,
      count: certificates.length,
      data: certificates,
    });
  } catch (error) {
    return next(error);
  }
};

exports.downloadCertificate = async (req, res, next) => {
  try {
    const certificate = await UserCertificate.findByPk(req.params.id, {
      include: [
        { model: Mission, as: 'mission', attributes: ['id', 'title', 'subject'] },
        { model: User, as: 'user', attributes: ['id', 'name'] },
      ],
    });

    if (!certificate) {
      return next(new ErrorResponse('Certificate not found', 404));
    }

    if (certificate.userId !== req.user.id && req.user.role !== 'admin') {
      return next(new ErrorResponse('Not authorized to download this certificate', 403));
    }

    const issueDate = new Date(certificate.issuedAt).toLocaleDateString();
    const lines = [
      'EduQuest Certificate of Completion',
      `Awarded To: ${certificate.user?.name || 'Learner'}`,
      `Course: ${certificate.mission?.title || 'Mission'}`,
      `Subject: ${certificate.mission?.subject || 'N/A'}`,
      `Certificate Code: ${certificate.certificateCode}`,
      `Issued: ${issueDate}`,
      'This certifies successful completion in EduQuest.',
    ];
    const pdfBuffer = buildSimplePdf(lines);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="eduquest-certificate-${certificate.certificateCode}.pdf"`
    );
    return res.send(pdfBuffer);
  } catch (error) {
    return next(error);
  }
};

exports.getCustomerOverview = async (req, res, next) => {
  try {
    const [plan, tasks, certificates, rooms] = await Promise.all([
      LearningPlan.findOne({ where: { userId: req.user.id, isActive: true } }),
      RevisionTask.count({ where: { userId: req.user.id, status: { [Op.ne]: 'done' } } }),
      UserCertificate.count({ where: { userId: req.user.id } }),
      StudyRoomMember.count({ where: { userId: req.user.id } }),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        hasLearningPlan: !!plan,
        pendingRevisionTasks: tasks,
        certificates,
        joinedStudyRooms: rooms,
      },
    });
  } catch (error) {
    return next(error);
  }
};
