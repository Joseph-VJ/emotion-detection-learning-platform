const express = require('express');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');
const {
  getUsers,
  getUserById,
  updateUserRole,
  updateUserStatus,
  resetUserProgress,
  getCreatorApplications,
  reviewCreatorApplication,
  getReviewQueue,
  reviewMissionDecision,
  addReviewComment,
  getModerationFlags,
  updateModerationFlag,
  getEvents,
  createEvent,
  updateEvent,
  archiveEvent,
  getAdminReports,
  exportAdminReports,
} = require('../controllers/adminController');

const router = express.Router();

router.use(protect);
router.use(authorize('admin'));

router.get('/users', getUsers);
router.get('/users/:id', getUserById);
router.patch('/users/:id/role', updateUserRole);
router.patch('/users/:id/status', updateUserStatus);
router.post('/users/:id/reset-progress', resetUserProgress);

router.get('/creator-applications', getCreatorApplications);
router.patch('/creator-applications/:id', reviewCreatorApplication);

router.get('/review-queue', getReviewQueue);
router.patch('/review-queue/:missionId/decision', reviewMissionDecision);
router.post('/review-queue/:missionId/comments', addReviewComment);

router.get('/moderation/flags', getModerationFlags);
router.patch('/moderation/flags/:id', updateModerationFlag);

router.get('/events', getEvents);
router.post('/events', createEvent);
router.put('/events/:id', updateEvent);
router.delete('/events/:id', archiveEvent);

router.get('/reports', getAdminReports);
router.get('/reports/export', exportAdminReports);

module.exports = router;
