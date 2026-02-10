const { Challenge, UserChallenge, User } = require('../models');
const ErrorResponse = require('../utils/errorResponse');
const { Op, literal } = require('sequelize');

// @desc    Get daily challenges
// @route   GET /api/challenges/daily
// @access  Private
exports.getDailyChallenges = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const challenges = await Challenge.findAll({
      where: {
        type: 'daily',
        active: true,
        [Op.or]: [
          { startDate: null },
          { startDate: { [Op.lte]: new Date() } },
        ],
        [Op.or]: [
          { endDate: null },
          { endDate: { [Op.gte]: new Date() } },
        ],
      },
    });

    // Get user's progress for each challenge
    const challengesWithProgress = await Promise.all(
      challenges.map(async (challenge) => {
        const userChallenge = await UserChallenge.findOne({
          where: {
            userId: req.user.id,
            challengeId: challenge.id,
          },
        });

        return {
          ...challenge.dataValues,
          userProgress: userChallenge || null,
        };
      })
    );

    res.status(200).json({ success: true, count: challengesWithProgress.length, data: challengesWithProgress });
  } catch (error) {
    next(error);
  }
};

// @desc    Get weekly challenges
// @route   GET /api/challenges/weekly
// @access  Private
exports.getWeeklyChallenges = async (req, res, next) => {
  try {
    const challenges = await Challenge.findAll({
      where: {
        type: 'weekly',
        active: true,
        [Op.or]: [
          { startDate: null },
          { startDate: { [Op.lte]: new Date() } },
        ],
        [Op.or]: [
          { endDate: null },
          { endDate: { [Op.gte]: new Date() } },
        ],
      },
    });

    const challengesWithProgress = await Promise.all(
      challenges.map(async (challenge) => {
        const userChallenge = await UserChallenge.findOne({
          where: {
            userId: req.user.id,
            challengeId: challenge.id,
          },
        });

        return {
          ...challenge.dataValues,
          userProgress: userChallenge || null,
        };
      })
    );

    res.status(200).json({ success: true, count: challengesWithProgress.length, data: challengesWithProgress });
  } catch (error) {
    next(error);
  }
};

// @desc    Complete challenge
// @route   POST /api/challenges/complete/:id
// @access  Private
exports.completeChallenge = async (req, res, next) => {
  try {
    const challenge = await Challenge.findByPk(req.params.id);

    if (!challenge) {
      return next(new ErrorResponse('Challenge not found', 404));
    }

    let userChallenge = await UserChallenge.findOne({
      where: {
        userId: req.user.id,
        challengeId: req.params.id,
      },
    });

    if (!userChallenge) {
      userChallenge = await UserChallenge.create({
        userId: req.user.id,
        challengeId: req.params.id,
        status: 'in_progress',
        progress: req.body.progress || {},
      });
    }

    // Check if requirement is met
    const requirement = challenge.requirement;
    const progress = userChallenge.progress || {};

    let completed = false;
    switch (requirement.type) {
      case 'mission_focus':
        completed = (progress.focus || 0) >= requirement.value;
        break;
      case 'emotion_duration':
        completed = (progress.seconds || 0) >= requirement.seconds;
        break;
      case 'zone_complete':
        completed = progress.completedZones?.includes(requirement.zone);
        break;
      case 'missions_count':
        completed = (progress.completed || 0) >= requirement.value;
        break;
      default:
        completed = true;
    }

    if (completed) {
      userChallenge.status = 'completed';
      userChallenge.completedAt = new Date();
      await userChallenge.save();
    }

    res.status(200).json({ success: true, data: userChallenge });
  } catch (error) {
    next(error);
  }
};

// @desc    Claim challenge reward
// @route   POST /api/challenges/claim/:id
// @access  Private
exports.claimReward = async (req, res, next) => {
  try {
    const userChallenge = await UserChallenge.findOne({
      where: {
        userId: req.user.id,
        challengeId: req.params.id,
      },
      include: [{ model: Challenge, as: 'challenge' }],
    });

    if (!userChallenge) {
      return next(new ErrorResponse('Challenge not found', 404));
    }

    if (userChallenge.status !== 'completed') {
      return next(new ErrorResponse('Challenge not completed yet', 400));
    }

    if (userChallenge.status === 'claimed') {
      return next(new ErrorResponse('Reward already claimed', 400));
    }

    const challenge = userChallenge.challenge;

    // Grant rewards
    await User.update(
      {
        xp: req.user.xp + challenge.xpReward,
        coins: req.user.coins + challenge.coinReward,
        gems: req.user.gems + challenge.gemReward,
      },
      { where: { id: req.user.id } }
    );

    userChallenge.status = 'claimed';
    userChallenge.claimedAt = new Date();
    await userChallenge.save();

    res.status(200).json({ success: true, data: userChallenge });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's challenge progress
// @route   GET /api/challenges/progress
// @access  Private
exports.getUserProgress = async (req, res, next) => {
  try {
    const userChallenges = await UserChallenge.findAll({
      where: { userId: req.user.id },
      include: [{ model: Challenge, as: 'challenge' }],
      order: [['createdAt', 'DESC']],
    });

    res.status(200).json({ success: true, count: userChallenges.length, data: userChallenges });
  } catch (error) {
    next(error);
  }
};

// @desc    Update challenge progress
// @route   PUT /api/challenges/progress/:id
// @access  Private
exports.updateProgress = async (req, res, next) => {
  try {
    const { progress } = req.body;

    let userChallenge = await UserChallenge.findOne({
      where: {
        userId: req.user.id,
        challengeId: req.params.id,
      },
    });

    if (!userChallenge) {
      userChallenge = await UserChallenge.create({
        userId: req.user.id,
        challengeId: req.params.id,
        status: 'in_progress',
        progress: progress || {},
      });
    } else {
      userChallenge.progress = { ...userChallenge.progress, ...progress };
      await userChallenge.save();
    }

    res.status(200).json({ success: true, data: userChallenge });
  } catch (error) {
    next(error);
  }
};
