const express = require("express");
const EngagementLog = require("../models/EngagementLog.sequelize");
const User = require("../models/User.sequelize");
const { protect } = require("../middleware/auth");

const router = express.Router();

// Log emotion data
router.post("/log", protect, async (req, res, next) => {
  try {
    const {
      missionId,
      sessionId,
      emotion,
      confidence,
      score,
      videoTimestamp,
      interventionTriggered,
      interventionType,
    } = req.body;

    const log = await EngagementLog.create({
      userId: req.user.id,
      missionId,
      sessionId,
      emotion,
      confidence,
      score,
      videoTimestamp,
      interventionTriggered,
      interventionType,
    });

    res.status(201).json({
      success: true,
      log,
    });
  } catch (error) {
    next(error);
  }
});

// Get engagement logs for a mission
router.get("/mission/:missionId", protect, async (req, res, next) => {
  try {
    const logs = await EngagementLog.findAll({
      where: {
        userId: req.user.id,
        missionId: req.params.missionId,
      },
      order: [['createdAt', 'DESC']],
      limit: 100,
    });

    res.json({
      success: true,
      count: logs.length,
      logs,
    });
  } catch (error) {
    next(error);
  }
});

// Get emotion stats for a mission
router.get("/stats/:missionId", protect, async (req, res, next) => {
  try {
    const stats = await EngagementLog.getEmotionStats(
      req.user.id,
      req.params.missionId
    );

    res.json({
      success: true,
      stats,
    });
  } catch (error) {
    next(error);
  }
});

// Get user's overall engagement summary
router.get("/summary", protect, async (req, res, next) => {
  try {
    const { fn, col } = require('sequelize');
    
    const summary = await EngagementLog.findAll({
      where: { userId: req.user.id },
      attributes: [
        [fn('COUNT', col('id')), 'totalLogs'],
        [fn('AVG', col('score')), 'avgScore'],
        [fn('SUM', fn('CASE', fn('WHEN', { interventionTriggered: true }, 1), 'ELSE', 0, 'END')), 'interventions'],
      ],
      raw: true,
    });

    const result = summary[0] || { totalLogs: 0, avgScore: 0, interventions: 0 };

    res.json({
      success: true,
      summary: {
        totalLogs: parseInt(result.totalLogs) || 0,
        avgScore: parseFloat(result.avgScore) || 0,
        interventions: parseInt(result.interventions) || 0,
      },
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
