const express = require('express');
const router = express.Router();
const {
  getFriends,
  getLeaderboard,
  getFriendRequests,
  sendFriendRequest,
  acceptFriendRequest,
  removeFriend,
  getUserProfile,
  searchUsers,
  sendMessage,
  getMessages,
} = require('../controllers/socialController');
const { protect } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

// Friends
router.route('/leaderboard').get(getLeaderboard);
router.route('/friends').get(getFriends);
router.route('/friend-requests').get(getFriendRequests);
router.route('/friends/request/:userId').post(sendFriendRequest);
router.route('/friends/accept/:id').put(acceptFriendRequest);
router.route('/friends/:id').delete(removeFriend);

// Profile
router.route('/profile/:userId').get(getUserProfile);
router.route('/users/search').get(searchUsers);

// Messages
router.route('/messages').post(sendMessage).get(getMessages);

module.exports = router;
