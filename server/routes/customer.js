const express = require('express');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');
const {
  getLearningPlan,
  upsertLearningPlan,
  getSessionReplay,
  generateRevisionTasks,
  getRevisionTasks,
  updateRevisionTask,
  getStudyRooms,
  createStudyRoom,
  joinStudyRoom,
  getCertificates,
  downloadCertificate,
  getCustomerOverview,
} = require('../controllers/customerController');

const router = express.Router();

router.use(protect);

// Customer plan and revision APIs (customer/admin)
router.get('/overview', authorize('customer', 'student', 'admin', 'creator'), getCustomerOverview);
router.get('/learning-plan', authorize('customer', 'student', 'admin'), getLearningPlan);
router.put('/learning-plan', authorize('customer', 'student', 'admin'), upsertLearningPlan);
router.get('/session-replay/:missionId', authorize('customer', 'student', 'admin'), getSessionReplay);
router.post('/revision-lab/generate', authorize('customer', 'student', 'admin'), generateRevisionTasks);
router.get('/revision-lab/tasks', authorize('customer', 'student', 'admin'), getRevisionTasks);
router.patch('/revision-lab/tasks/:id', authorize('customer', 'student', 'admin'), updateRevisionTask);

// Study rooms are available to all authenticated users.
router.get('/study-rooms', getStudyRooms);
router.post('/study-rooms', authorize('customer', 'student', 'admin'), createStudyRoom);
router.post('/study-rooms/:id/join', joinStudyRoom);

router.get('/certificates', authorize('customer', 'student', 'admin'), getCertificates);
router.get('/certificates/:id/download', authorize('customer', 'student', 'admin'), downloadCertificate);

module.exports = router;
