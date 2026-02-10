const express = require('express');
const router = express.Router();
const {
  submitScore,
  getLeaderboard,
  getPersonalBest,
  getRecentScores,
} = require('../controllers/minigameController');
const { protect } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

router.route('/personal-best').get(getPersonalBest);
router.route('/recent').get(getRecentScores);
router.route('/:gameType/score').post(submitScore);
router.route('/:gameType/leaderboard').get(getLeaderboard);

module.exports = router;
