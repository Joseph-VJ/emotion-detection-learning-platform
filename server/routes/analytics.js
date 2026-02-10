const express = require('express');
const router = express.Router();
const {
  getPersonalAnalytics,
  getEmotionInsights,
  getLearningTime,
  exportData,
} = require('../controllers/analyticsController');
const { protect } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

router.route('/personal').get(getPersonalAnalytics);
router.route('/emotions').get(getEmotionInsights);
router.route('/learning-time').get(getLearningTime);
router.route('/export').get(exportData);

module.exports = router;
