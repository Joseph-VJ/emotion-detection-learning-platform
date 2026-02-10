const express = require("express");
const Mission = require("../models/Mission.sequelize");
const User = require("../models/User.sequelize");
const { protect } = require("../middleware/auth");
const { authorize } = require("../middleware/authorize");

const router = express.Router();

// Get all missions
router.get("/", protect, async (req, res, next) => {
  try {
    const { subject, difficulty, includeInactive = 'false' } = req.query;
    let where = { isActive: true };

    if (req.user.role === 'admin' && includeInactive === 'true') {
      where = {};
    }
    
    if (subject) where.subject = subject;
    if (difficulty) where.difficulty = difficulty;
    
    const missions = await Mission.findAll({
      where,
      order: [['order', 'ASC'], ['createdAt', 'DESC']],
    });
    
    res.json({
      success: true,
      count: missions.length,
      missions,
    });
  } catch (error) {
    next(error);
  }
});

// Create mission (Admin only)
router.post("/", protect, authorize('admin'), async (req, res, next) => {
  try {
    const mission = await Mission.create(req.body);
    res.status(201).json({
      success: true,
      mission,
    });
  } catch (error) {
    next(error);
  }
});

// Update mission (Admin only)
router.put("/:id", protect, authorize('admin'), async (req, res, next) => {
  try {
    const mission = await Mission.findByPk(req.params.id);
    if (!mission) {
      return res.status(404).json({ success: false, error: "Mission not found" });
    }

    await mission.update(req.body);
    return res.status(200).json({
      success: true,
      mission,
    });
  } catch (error) {
    return next(error);
  }
});

// Delete mission (Admin only)
router.delete("/:id", protect, authorize('admin'), async (req, res, next) => {
  try {
    const mission = await Mission.findByPk(req.params.id);
    if (!mission) {
      return res.status(404).json({ success: false, error: "Mission not found" });
    }
    await mission.destroy();
    return res.status(200).json({
      success: true,
      data: {},
    });
  } catch (error) {
    return next(error);
  }
});

// Get missions by subject
router.get("/subject/:subject", protect, async (req, res, next) => {
  try {
    const missions = await Mission.findAll({ 
      where: {
        subject: req.params.subject,
        isActive: true 
      },
      order: [['order', 'ASC']],
    });
    
    res.json({
      success: true,
      count: missions.length,
      missions,
    });
  } catch (error) {
    next(error);
  }
});

// Get single mission
router.get("/:id", protect, async (req, res, next) => {
  try {
    const mission = await Mission.findByPk(req.params.id);
    
    if (!mission) {
      return res.status(404).json({ success: false, error: "Mission not found" });
    }
    
    res.json({
      success: true,
      mission,
    });
  } catch (error) {
    next(error);
  }
});

// Complete mission and persist learner progress
router.post("/:id/complete", protect, async (req, res, next) => {
  try {
    const mission = await Mission.findByPk(req.params.id);
    if (!mission) {
      return res.status(404).json({ success: false, error: "Mission not found" });
    }

    const user = await User.findByPk(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, error: "User not found" });
    }

    const completed = Array.isArray(user.missionsCompleted) ? [...user.missionsCompleted] : [];
    const alreadyCompleted = completed.includes(mission.id);

    if (!alreadyCompleted) {
      completed.push(mission.id);
      const newXP = (user.xp || 0) + (mission.xpReward || 0);
      const newLevel = Math.floor(newXP / 1000) + 1;

      await user.update({
        xp: newXP,
        level: Math.max(newLevel, 1),
        missionsCompleted: completed,
      });
    }

    return res.status(200).json({
      success: true,
      alreadyCompleted,
      mission: {
        id: mission.id,
        title: mission.title,
        xpReward: mission.xpReward || 0,
      },
      user: {
        id: user.id,
        xp: user.xp,
        level: user.level,
        missionsCompleted: user.missionsCompleted,
        coins: user.coins,
        gems: user.gems,
      },
    });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
