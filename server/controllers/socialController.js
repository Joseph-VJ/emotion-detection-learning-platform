const { User, Friendship, Message, UserAchievement, ClanMember } = require('../models');
const ErrorResponse = require('../utils/errorResponse');
const { Op, literal } = require('sequelize');

// @desc    Get user's friends
// @route   GET /api/social/friends
// @access  Private
exports.getFriends = async (req, res, next) => {
  try {
    const friendships = await Friendship.findAll({
      where: {
        [Op.or]: [{ user1Id: req.user.id }, { user2Id: req.user.id }],
        status: 'accepted',
      },
      include: [
        { model: User, as: 'user1', attributes: ['id', 'name', 'email', 'role', 'profilePic', 'level', 'xp', 'lastLogin'] },
        { model: User, as: 'user2', attributes: ['id', 'name', 'email', 'role', 'profilePic', 'level', 'xp', 'lastLogin'] },
      ],
    });

    // Transform to get friend info
    const friends = friendships.map((f) => {
      const friend = f.user1Id === req.user.id ? f.user2 : f.user1;
      return {
        id: friend.id,
        friendshipId: f.id,
        name: friend.name,
        email: friend.email,
        role: friend.role,
        profilePic: friend.profilePic,
        level: friend.level,
        xp: friend.xp,
        lastLogin: friend.lastLogin,
        status: 'online', // Could be enhanced with real online tracking
        friendshipSince: f.createdAt,
      };
    });

    res.status(200).json({ success: true, count: friends.length, data: friends });
  } catch (error) {
    next(error);
  }
};

// @desc    Get friend requests
// @route   GET /api/social/friend-requests
// @access  Private
exports.getFriendRequests = async (req, res, next) => {
  try {
    const requests = await Friendship.findAll({
      where: {
        user2Id: req.user.id,
        status: 'pending',
      },
      include: [
        { model: User, as: 'user1', attributes: ['id', 'name', 'email', 'role', 'profilePic', 'level'] },
      ],
    });

    res.status(200).json({ success: true, count: requests.length, data: requests });
  } catch (error) {
    next(error);
  }
};

// @desc    Send friend request
// @route   POST /api/social/friends/request/:userId
// @access  Private
exports.sendFriendRequest = async (req, res, next) => {
  try {
    const targetUserId = req.params.userId;

    if (targetUserId === req.user.id) {
      return next(new ErrorResponse('Cannot add yourself', 400));
    }

    const targetUser = await User.findByPk(targetUserId);
    if (!targetUser) {
      return next(new ErrorResponse('User not found', 404));
    }

    // Check if already friends or pending
    const existing = await Friendship.findOne({
      where: {
        [Op.or]: [
          { user1Id: req.user.id, user2Id: targetUserId },
          { user1Id: targetUserId, user2Id: req.user.id },
        ],
      },
    });

    if (existing) {
      return next(new ErrorResponse('Friendship already exists or pending', 400));
    }

    const friendship = await Friendship.create({
      user1Id: req.user.id,
      user2Id: targetUserId,
      status: 'pending',
      initiatedBy: req.user.id,
    });

    res.status(201).json({ success: true, data: friendship });
  } catch (error) {
    next(error);
  }
};

// @desc    Accept friend request
// @route   PUT /api/social/friends/accept/:id
// @access  Private
exports.acceptFriendRequest = async (req, res, next) => {
  try {
    const friendship = await Friendship.findOne({
      where: { id: req.params.id, user2Id: req.user.id, status: 'pending' },
    });

    if (!friendship) {
      return next(new ErrorResponse('Friend request not found', 404));
    }

    friendship.status = 'accepted';
    await friendship.save();

    // Check for "First Friend" achievement
    const friendCount = await Friendship.count({
      where: {
        [Op.or]: [{ user1Id: req.user.id }, { user2Id: req.user.id }],
        status: 'accepted',
      },
    });

    if (friendCount === 1) {
      // Note: Achievement auto-unlock will be handled by seed data with proper IDs
      // The frontend can check for friend count >= 1 and call the unlock endpoint
    }

    res.status(200).json({ success: true, data: friendship });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove friend
// @route   DELETE /api/social/friends/:id
// @access  Private
exports.removeFriend = async (req, res, next) => {
  try {
    // Primary path: remove by friendship record id
    let friendship = await Friendship.findOne({
      where: {
        id: req.params.id,
        [Op.or]: [{ user1Id: req.user.id }, { user2Id: req.user.id }],
      },
    });

    // Compatibility path: remove by friend user id
    if (!friendship) {
      friendship = await Friendship.findOne({
        where: {
          [Op.or]: [
            { user1Id: req.user.id, user2Id: req.params.id },
            { user1Id: req.params.id, user2Id: req.user.id },
          ],
        },
      });
    }

    if (!friendship) {
      return next(new ErrorResponse('Friendship not found', 404));
    }

    await friendship.destroy();

    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user profile
// @route   GET /api/social/profile/:userId
// @access  Private
exports.getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.userId, {
      attributes: ['id', 'name', 'email', 'profilePic', 'level', 'xp', 'streak', 'totalWatchTime', 'missionsCompleted', 'createdAt'],
    });

    if (!user) {
      return next(new ErrorResponse('User not found', 404));
    }

    // Get user's achievements
    const achievements = await UserAchievement.findAll({
      where: { userId: req.params.userId, showcase: true },
      include: [{ model: require('../models').Achievement, as: 'achievement' }],
      limit: 6,
    });

    res.status(200).json({ success: true, data: { ...user.dataValues, showcaseAchievements: achievements } });
  } catch (error) {
    next(error);
  }
};

// @desc    Search users
// @route   GET /api/social/users/search
// @access  Private
exports.searchUsers = async (req, res, next) => {
  try {
    const { q } = req.query;

    if (!q || q.length < 2) {
      return res.status(200).json({ success: true, count: 0, data: [] });
    }

    const users = await User.findAll({
      where: {
        id: { [Op.ne]: req.user.id },
        [Op.or]: [
          { name: { [Op.like]: `%${q}%` } },
          { email: { [Op.like]: `%${q}%` } },
        ],
      },
      attributes: ['id', 'name', 'email', 'role', 'profilePic', 'level', 'xp'],
      limit: 20,
    });

    res.status(200).json({ success: true, count: users.length, data: users });
  } catch (error) {
    next(error);
  }
};

// @desc    Send message
// @route   POST /api/social/messages
// @access  Private
exports.sendMessage = async (req, res, next) => {
  try {
    const { receiverId: rawReceiverId, recipientId, content, clanId } = req.body;
    const receiverId = rawReceiverId || recipientId;

    if (!content || content.trim().length === 0) {
      return next(new ErrorResponse('Message content is required', 400));
    }

    if (!receiverId && !clanId) {
      return next(new ErrorResponse('Receiver or clan ID is required', 400));
    }

    if (receiverId && clanId) {
      return next(new ErrorResponse('Provide receiverId or clanId, not both', 400));
    }

    if (receiverId && receiverId === req.user.id) {
      return next(new ErrorResponse('Cannot send a message to yourself', 400));
    }

    if (clanId) {
      const membership = await ClanMember.findOne({
        where: { clanId, userId: req.user.id },
      });

      if (!membership) {
        return next(new ErrorResponse('You are not a member of this clan', 403));
      }
    }

    const message = await Message.create({
      senderId: req.user.id,
      receiverId: receiverId || null,
      clanId: clanId || null,
      content: content.trim(),
      type: clanId ? 'clan' : 'direct',
    });

    res.status(201).json({ success: true, data: message });
  } catch (error) {
    next(error);
  }
};

// @desc    Global XP leaderboard
// @route   GET /api/social/leaderboard
// @access  Private
exports.getLeaderboard = async (req, res, next) => {
  try {
    const requestedLimit = Number(req.query.limit) || 20;
    const limit = Math.min(Math.max(requestedLimit, 1), 100);

    const users = await User.findAll({
      where: { status: 'active' },
      attributes: ['id', 'name', 'profilePic', 'xp', 'level', 'streak'],
      order: [['xp', 'DESC'], ['level', 'DESC'], ['streak', 'DESC'], ['createdAt', 'ASC']],
      limit,
    });

    const data = users.map((entry, index) => ({
      id: entry.id,
      userId: entry.id,
      name: entry.name,
      profilePic: entry.profilePic,
      xp: entry.xp,
      level: entry.level,
      streak: entry.streak,
      rank: index + 1,
      isCurrentUser: entry.id === req.user.id,
      avatar: entry.name?.charAt(0)?.toUpperCase() || '?',
    }));

    res.status(200).json({ success: true, count: data.length, data });
  } catch (error) {
    next(error);
  }
};

// @desc    Get messages
// @route   GET /api/social/messages
// @access  Private
exports.getMessages = async (req, res, next) => {
  try {
    const { type, userId, clanId } = req.query;

    const where = {
      [Op.or]: [{ senderId: req.user.id }, { receiverId: req.user.id }],
    };

    if (type === 'direct' && userId) {
      where[Op.and] = [
        { [Op.or]: [{ senderId: userId }, { receiverId: userId }] },
      ];
    } else if (type === 'clan' && clanId) {
      const membership = await ClanMember.findOne({
        where: { clanId, userId: req.user.id },
      });

      if (!membership) {
        return next(new ErrorResponse('You are not a member of this clan', 403));
      }

      where.clanId = clanId;
      delete where[Op.or];
    }

    const messages = await Message.findAll({
      where,
      include: [
        { model: User, as: 'sender', attributes: ['id', 'name', 'profilePic'] },
      ],
      order: [['createdAt', 'DESC']],
      limit: 50,
    });

    res.status(200).json({ success: true, count: messages.length, data: messages.reverse() });
  } catch (error) {
    next(error);
  }
};
