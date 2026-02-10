const { MiniGameScore, User } = require('../models');
const ErrorResponse = require('../utils/errorResponse');
const { Op, literal } = require('sequelize');
const { sequelize } = require('../config/database');

// @desc    Submit mini-game score
// @route   POST /api/minigames/:gameType/score
// @access  Private
exports.submitScore = async (req, res, next) => {
  try {
    const { gameType } = req.params;
    const { score, accuracy, duration } = req.body;

    if (!['reaction', 'quiz', 'memory', 'focus', 'emotion'].includes(gameType)) {
      return next(new ErrorResponse('Invalid game type', 400));
    }

    if (score === undefined || score === null) {
      return next(new ErrorResponse('Score is required', 400));
    }

    // Calculate rewards based on score
    let xpEarned = 0;
    let coinsEarned = 0;

    // XP tiers
    if (score <= 40) {
      xpEarned = 25;
      coinsEarned = 10;
    } else if (score <= 70) {
      xpEarned = 50;
      coinsEarned = 25;
    } else if (score <= 100) {
      xpEarned = 100;
      coinsEarned = 50;
    } else {
      xpEarned = 150;
      coinsEarned = 100;
    }

    // Save score
    const gameScore = await MiniGameScore.create({
      userId: req.user.id,
      gameType,
      score,
      accuracy: accuracy || 0,
      duration: duration || 0,
      xpEarned,
      coinsEarned,
    });

    // Grant rewards
    await User.update(
      {
        xp: req.user.xp + xpEarned,
        coins: req.user.coins + coinsEarned,
      },
      { where: { id: req.user.id } }
    );

    res.status(201).json({ success: true, data: gameScore });
  } catch (error) {
    next(error);
  }
};

// @desc    Get game leaderboard
// @route   GET /api/minigames/:gameType/leaderboard
// @access  Private
exports.getLeaderboard = async (req, res, next) => {
  try {
    const { gameType } = req.params;
    const { limit = 10 } = req.query;

    if (!['reaction', 'quiz', 'memory', 'focus', 'emotion'].includes(gameType)) {
      return next(new ErrorResponse('Invalid game type', 400));
    }

    // Get best score per user
    const leaderboard = await MiniGameScore.findAll({
      where: { gameType },
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'profilePic', 'level'] },
      ],
      order: [['score', 'DESC']],
      limit: parseInt(limit),
    });

    // Get user's best score
    const userBest = await MiniGameScore.findOne({
      where: { userId: req.user.id, gameType },
      order: [['score', 'DESC']],
    });

    res.status(200).json({
      success: true,
      count: leaderboard.length,
      data: leaderboard,
      userBest: userBest?.score || 0,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get personal best scores
// @route   GET /api/minigames/personal-best
// @access  Private
exports.getPersonalBest = async (req, res, next) => {
  try {
    const gameTypes = ['reaction', 'quiz', 'memory', 'focus', 'emotion'];

    const personalBests = await Promise.all(
      gameTypes.map(async (gameType) => {
        const best = await MiniGameScore.findOne({
          where: { userId: req.user.id, gameType },
          order: [['score', 'DESC']],
        });

        return {
          gameType,
          bestScore: best?.score || 0,
          bestAccuracy: best?.accuracy || 0,
          plays: await MiniGameScore.count({
            where: { userId: req.user.id, gameType },
          }),
          totalXP: await MiniGameScore.sum('xpEarned', {
            where: { userId: req.user.id, gameType },
          }) || 0,
        };
      })
    );

    res.status(200).json({ success: true, data: personalBests });
  } catch (error) {
    next(error);
  }
};

// @desc    Get recent game scores
// @route   GET /api/minigames/recent
// @access  Private
exports.getRecentScores = async (req, res, next) => {
  try {
    const { limit = 20 } = req.query;

    const scores = await MiniGameScore.findAll({
      where: { userId: req.user.id },
      order: [['playedAt', 'DESC']],
      limit: parseInt(limit),
    });

    res.status(200).json({ success: true, count: scores.length, data: scores });
  } catch (error) {
    next(error);
  }
};
