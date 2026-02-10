const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');
const { handleUpload } = require('../middleware/upload');
const {
  uploadVideo,
  submitCreatorApplication,
  getCreatorApplication,
  createMission,
  getMyMissions,
  updateMission,
  deleteMission,
  submitMissionForReview,
  getMySubmissions,
  getSubmissionFeedback,
  resubmitSubmission,
  getMyAnalytics
} = require('../controllers/creatorController');

// All routes require authentication
router.use(protect);

// Creator application endpoints (customer onboarding)
router.post('/application', authorize('customer', 'student'), submitCreatorApplication);
router.get('/application', getCreatorApplication);

// Creator/admin endpoints
router.use(authorize('creator', 'admin'));

// Upload video file
router.post('/upload', handleUpload, uploadVideo);

// Mission management routes
router.post('/missions', createMission);
router.get('/missions', getMyMissions);
router.put('/missions/:id', updateMission);
router.delete('/missions/:id', deleteMission);
router.post('/missions/:id/submit-review', submitMissionForReview);

// Analytics route
router.get('/analytics', getMyAnalytics);
router.get('/submissions', getMySubmissions);
router.get('/submissions/:id/feedback', getSubmissionFeedback);
router.post('/submissions/:id/resubmit', resubmitSubmission);

module.exports = router;
