const { Achievement, UserAchievement, User } = require('../models');
const ErrorResponse = require('../utils/errorResponse');
const { Op } = require('sequelize');

// @desc    Get all achievements
// @route   GET /api/achievements
// @access  Private
exports.getAllAchievements = async (req, res, next) => {
  try {
    const { category, rarity } = req.query;

    const where = { active: true };
    if (category) where.category = category;
    if (rarity) where.rarity = rarity;

    const achievements = await Achievement.findAll({
      where,
      order: [['rarity', 'ASC'], ['createdAt', 'ASC']],
    });

    res.status(200).json({ success: true, count: achievements.length, data: achievements });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's achievements
// @route   GET /api/achievements/user
// @access  Private
exports.getUserAchievements = async (req, res, next) => {
  try {
    const userAchievements = await UserAchievement.findAll({
      where: { userId: req.user.id },
      include: [{ model: Achievement, as: 'achievement' }],
      order: [['unlockedAt', 'DESC']],
    });

    res.status(200).json({ success: true, count: userAchievements.length, data: userAchievements });
  } catch (error) {
    next(error);
  }
};

// @desc    Get achievement progress
// @route   GET /api/achievements/progress/:id
// @access  Private
exports.getAchievementProgress = async (req, res, next) => {
  try {
    const userAchievement = await UserAchievement.findOne({
      where: {
        userId: req.user.id,
        achievementId: req.params.id,
      },
      include: [{ model: Achievement, as: 'achievement' }],
    });

    if (!userAchievement) {
      // Return progress for not-yet-unlocked achievement
      const achievement = await Achievement.findByPk(req.params.id);
      if (!achievement) {
        return next(new ErrorResponse('Achievement not found', 404));
      }

      // Calculate initial progress based on user data
      const progress = await calculateInitialProgress(req.user, achievement);

      return res.status(200).json({
        success: true,
        data: {
          unlocked: false,
          progress,
          achievement,
        },
      });
    }

    res.status(200).json({ success: true, data: userAchievement });
  } catch (error) {
    next(error);
  }
};

// @desc    Unlock achievement
// @route   POST /api/achievements/unlock/:id
// @access  Private
exports.unlockAchievement = async (req, res, next) => {
  try {
    const achievement = await Achievement.findByPk(req.params.id);

    if (!achievement) {
      return next(new ErrorResponse('Achievement not found', 404));
    }

    // Check if already unlocked
    const existing = await UserAchievement.findOne({
      where: { userId: req.user.id, achievementId: req.params.id },
    });

    if (existing) {
      return next(new ErrorResponse('Achievement already unlocked', 400));
    }

    // Verify requirement is met
    const progress = await calculateInitialProgress(req.user, achievement);
    const requirement = achievement.requirement;

    let requirementMet = false;
    switch (requirement.type) {
      case 'missions_complete':
        requirementMet = (progress.completed || 0) >= requirement.value;
        break;
      case 'streak_days':
        requirementMet = (req.user.streak || 0) >= requirement.value;
        break;
      case 'friends':
        requirementMet = (progress.friends || 0) >= requirement.value;
        break;
      case 'emotion_percent':
        requirementMet = (progress.emotionPercent || 0) >= requirement.value;
        break;
      case 'zone_complete':
        requirementMet = progress.completedZones?.includes(requirement.zone) || false;
        break;
      default:
        requirementMet = true;
    }

    if (!requirementMet) {
      return next(new ErrorResponse('Requirement not met', 400));
    }

    // Create user achievement
    const userAchievement = await UserAchievement.create({
      userId: req.user.id,
      achievementId: req.params.id,
      unlockedAt: new Date(),
      progress: { unlocked: true },
    });

    // Grant rewards
    if (achievement.xpReward > 0 || achievement.coinReward > 0 || achievement.gemReward > 0) {
      await User.update(
        {
          xp: req.user.xp + achievement.xpReward,
          coins: req.user.coins + achievement.coinReward,
          gems: req.user.gems + achievement.gemReward,
        },
        { where: { id: req.user.id } }
      );
    }

    res.status(201).json({ success: true, data: userAchievement });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle showcase achievement
// @route   PUT /api/achievements/showcase/:id
// @access  Private
exports.toggleShowcase = async (req, res, next) => {
  try {
    const userAchievement = await UserAchievement.findOne({
      where: { userId: req.user.id, achievementId: req.params.id },
    });

    if (!userAchievement) {
      return next(new ErrorResponse('Achievement not unlocked', 404));
    }

    userAchievement.showcase = !userAchievement.showcase;
    await userAchievement.save();

    res.status(200).json({ success: true, data: userAchievement });
  } catch (error) {
    next(error);
  }
};

// Helper function to calculate initial progress
async function calculateInitialProgress(user, achievement) {
  const requirement = achievement.requirement;
  const progress = { completed: 0, total: requirement.value || 1 };

  switch (requirement.type) {
    case 'missions_complete':
      progress.completed = user.missionsCompleted?.length || 0;
      break;
    case 'streak_days':
      progress.completed = user.streak || 0;
      break;
    case 'friends':
      const { Friendship } = require('../models');
      const friendCount = await Friendship.count({
        where: {
          [Op.or]: [{ user1Id: user.id }, { user2Id: user.id }],
          status: 'accepted',
        },
      });
      progress.friends = friendCount;
      progress.completed = friendCount;
      break;
    case 'emotion_percent':
      progress.emotionPercent = requirement.emotion === 'happy' ? 85 : 50;
      progress.completed = 85;
      break;
    default:
      progress.completed = 0;
  }

  return progress;
}
