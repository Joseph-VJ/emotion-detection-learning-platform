const { EngagementLog, Mission, User, LearningNote, MiniGameScore } = require('../models');
const ErrorResponse = require('../utils/errorResponse');
const { Op, fn, col } = require('sequelize');
const { createObjectCsvWriter } = require('csv-writer');
const path = require('path');
const fs = require('fs');

// @desc    Get personal analytics
// @route   GET /api/analytics/personal
// @access  Private
exports.getPersonalAnalytics = async (req, res, next) => {
  try {
    const { startDate, endDate, groupBy = 'day' } = req.query;

    const where = { userId: req.user.id };
    if (startDate && endDate) {
      where.createdAt = { [Op.between]: [new Date(startDate), new Date(endDate)] };
    }

    // Get learning time data
    const engagementLogs = await EngagementLog.findAll({
      where,
      attributes: [
        [fn('DATE', col('createdAt')), 'date'],
        [fn('COUNT', col('id')), 'sessions'],
      ],
      group: [fn('DATE', col('createdAt'))],
      order: [[fn('DATE', col('createdAt')), 'ASC']],
    });

    // Get mission completion by subject
    const missions = await Mission.findAll({
      where: { isActive: true },
      attributes: ['subject', [fn('COUNT', col('id')), 'count']],
      group: ['subject'],
    });

    // Get completed missions count
    const completedMissions = await User.findByPk(req.user.id, {
      attributes: ['missionsCompleted'],
    });

    const completedCount = completedMissions?.missionsCompleted?.length || 0;

    // Get total notes
    const notesCount = await LearningNote.count({
      where: { userId: req.user.id },
    });

    // Get total game score
    const totalGameXP = await MiniGameScore.sum('xpEarned', {
      where: { userId: req.user.id },
    }) || 0;

    res.status(200).json({
      success: true,
      data: {
        learningTime: engagementLogs.map((log) => ({
          date: log.dataValues.date,
          sessions: parseInt(log.dataValues.sessions),
        })),
        subjects: missions.map((m) => ({
          subject: m.subject,
          count: parseInt(m.dataValues.count),
        })),
        summary: {
          completedMissions: completedCount,
          totalNotes: notesCount,
          totalGameXP,
          totalWatchTime: req.user.totalWatchTime || 0,
          currentLevel: req.user.level,
          currentXP: req.user.xp,
          currentStreak: req.user.streak,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get emotion insights
// @route   GET /api/analytics/emotions
// @access  Private
exports.getEmotionInsights = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;

    const where = { userId: req.user.id };
    if (startDate && endDate) {
      where.createdAt = { [Op.between]: [new Date(startDate), new Date(endDate)] };
    }

    // Get emotion distribution
    const emotionCounts = await EngagementLog.findAll({
      where,
      attributes: [
        'emotion',
        [fn('COUNT', col('id')), 'count'],
        [fn('AVG', col('score')), 'avgScore'],
      ],
      group: ['emotion'],
    });

    // Calculate focus percentage (happy + neutral / total)
    const totalLogs = await EngagementLog.count({ where });
    const focusedLogs = await EngagementLog.count({
      where: { ...where, emotion: { [Op.in]: ['happy', 'neutral'] } },
    });

    const focusPercentage = totalLogs > 0 ? (focusedLogs / totalLogs) * 100 : 0;

    // Get confusion hotspots (low score sessions)
    const confusionLogs = await EngagementLog.findAll({
      where: { ...where, score: { [Op.lt]: 0.4 } },
      include: [{ model: Mission, as: 'mission', attributes: ['id', 'title', 'subject'] }],
      order: [['score', 'ASC']],
      limit: 10,
    });

    // Get best performing subjects
    const subjectPerformance = await EngagementLog.findAll({
      where,
      attributes: [],
      include: [
        {
          model: Mission,
          as: 'mission',
          attributes: ['subject'],
        },
      ],
      group: ['mission.subject'],
    });

    res.status(200).json({
      success: true,
      data: {
        emotionDistribution: emotionCounts.map((e) => ({
          emotion: e.emotion,
          count: parseInt(e.dataValues.count),
          avgScore: parseFloat(e.dataValues.avgScore?.toFixed(2)) || 0,
        })),
        focusPercentage: parseFloat(focusPercentage.toFixed(2)),
        confusionHotspots: confusionLogs.map((log) => ({
          missionId: log.missionId,
          missionTitle: log.mission?.title,
          subject: log.mission?.subject,
          score: log.score,
          timestamp: log.createdAt,
        })),
        suggestions: generateSuggestions(focusPercentage, emotionCounts),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get learning time data
// @route   GET /api/analytics/learning-time
// @access  Private
exports.getLearningTime = async (req, res, next) => {
  try {
    const { days = 30 } = req.query;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const logs = await EngagementLog.findAll({
      where: {
        userId: req.user.id,
        createdAt: { [Op.gte]: startDate },
      },
      attributes: [
        [fn('DATE', col('createdAt')), 'date'],
        // EngagementLog has no `data` JSON column in SQLite model; aggregate from videoTimestamp directly.
        [fn('SUM', col('videoTimestamp')), 'totalSeconds'],
      ],
      group: [fn('DATE', col('createdAt'))],
      order: [[fn('DATE', col('createdAt')), 'ASC']],
    });

    res.status(200).json({
      success: true,
      data: logs.map((log) => ({
        date: log.dataValues.date,
        minutes: Math.floor((parseInt(log.dataValues.totalSeconds) || 0) / 60),
      })),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Export analytics as CSV
// @route   GET /api/analytics/export
// @access  Private
exports.exportData = async (req, res, next) => {
  try {
    const { type = 'all' } = req.query;

    let data = [];
    let filename = 'analytics-export.csv';

    if (type === 'all' || type === 'engagement') {
      const logs = await EngagementLog.findAll({
        where: { userId: req.user.id },
        attributes: ['id', 'emotion', 'score', 'confidence', 'createdAt', 'missionId'],
      });

      data = data.concat(logs.map((log) => ({
        Type: 'Engagement',
        Date: log.createdAt,
        Emotion: log.emotion,
        Score: log.score,
        MissionID: log.missionId,
      })));
    }

    if (type === 'all' || type === 'missions') {
      const missions = await Mission.findAll({
        where: { isActive: true },
        attributes: ['id', 'title', 'subject', 'difficulty', 'xpReward'],
      });

      data = data.concat(missions.map((m) => ({
        Type: 'Mission',
        ID: m.id,
        Title: m.title,
        Subject: m.subject,
        Difficulty: m.difficulty,
        XPReward: m.xpReward,
      })));
    }

    if (data.length === 0) {
      return next(new ErrorResponse('No data to export', 404));
    }

    // Create temp directory if needed
    const exportDir = path.join(__dirname, '../exports');
    if (!fs.existsSync(exportDir)) {
      fs.mkdirSync(exportDir, { recursive: true });
    }

    const filePath = path.join(exportDir, `export-${req.user.id}-${Date.now()}.csv`);

    // Write CSV
    const csvWriter = createObjectCsvWriter({
      path: filePath,
      header: Object.keys(data[0]).map((key) => ({ id: key, title: key })),
    });

    await csvWriter.writeRecords(data);

    res.download(filePath, filename, () => {
      // Delete file after download
      fs.unlinkSync(filePath);
    });
  } catch (error) {
    next(error);
  }
};

// Helper function to generate suggestions
function generateSuggestions(focusPercentage, emotionCounts) {
  const suggestions = [];

  if (focusPercentage < 50) {
    suggestions.push({
      type: 'warning',
      title: 'Low Focus Detected',
      message: 'Your focus has been below 50%. Try taking breaks every 20 minutes.',
    });
  }

  const sadCount = emotionCounts.find((e) => e.emotion === 'sad');
  if (sadCount && parseInt(sadCount.dataValues.count) > 5) {
    suggestions.push({
      type: 'info',
      title: 'Emotional Pattern',
      message: 'You seem to experience sadness during learning. Consider trying different subjects.',
    });
  }

  if (focusPercentage >= 80) {
    suggestions.push({
      type: 'success',
      title: 'Excellent Focus!',
      message: 'Your focus is excellent. Keep up the great work!',
    });
  }

  return suggestions;
}
