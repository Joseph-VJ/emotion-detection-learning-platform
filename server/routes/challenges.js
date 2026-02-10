const express = require('express');
const router = express.Router();
const {
  getDailyChallenges,
  getWeeklyChallenges,
  completeChallenge,
  claimReward,
  getUserProgress,
  updateProgress,
} = require('../controllers/challengeController');
const { protect } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

router.route('/daily').get(getDailyChallenges);
router.route('/weekly').get(getWeeklyChallenges);
router.route('/complete/:id').post(completeChallenge);
router.route('/claim/:id').post(claimReward);
router.route('/progress').get(getUserProgress);
router.route('/progress/:id').put(updateProgress);

module.exports = router;
