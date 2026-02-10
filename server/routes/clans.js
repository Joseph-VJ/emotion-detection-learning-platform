const express = require('express');
const router = express.Router();
const {
  getAllClans,
  getClanById,
  createClan,
  joinClan,
  leaveClan,
  getMembers,
  promoteMember,
  sendClanMessage,
  getClanMessages,
} = require('../controllers/clanController');
const { protect } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

router.route('/').get(getAllClans).post(createClan);
router.route('/:id').get(getClanById);
router.route('/:id/join').post(joinClan);
router.route('/:id/leave').post(leaveClan);
router.route('/:id/members').get(getMembers);
router.route('/:id/promote/:userId').put(promoteMember);
router.route('/:id/message').post(sendClanMessage);
router.route('/:id/messages').get(getClanMessages);

module.exports = router;
