const express = require('express');
const router = express.Router();
const {
  getAllAchievements,
  getUserAchievements,
  getAchievementProgress,
  unlockAchievement,
  toggleShowcase,
} = require('../controllers/achievementController');
const { protect } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

router.route('/').get(getAllAchievements);
router.route('/user').get(getUserAchievements);
router.route('/progress/:id').get(getAchievementProgress);
router.route('/unlock/:id').post(unlockAchievement);
router.route('/showcase/:id').put(toggleShowcase);

module.exports = router;
