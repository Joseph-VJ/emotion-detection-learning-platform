const { Clan, ClanMember, User, Message } = require('../models');
const ErrorResponse = require('../utils/errorResponse');
const { Op, literal } = require('sequelize');

// @desc    Get all clans
// @route   GET /api/clans
// @access  Private
exports.getAllClans = async (req, res, next) => {
  try {
    const { search } = req.query;

    const where = {};
    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } },
      ];
    }

    const clans = await Clan.findAll({
      where,
      include: [
        { model: User, as: 'owner', attributes: ['id', 'name', 'profilePic'] },
      ],
      order: [['totalXp', 'DESC']],
    });

    // Add member count for each clan
    const clansWithMemberStatus = await Promise.all(
      clans.map(async (clan) => {
        const userMembership = await ClanMember.findOne({
          where: { clanId: clan.id, userId: req.user.id },
        });

        return {
          ...clan.dataValues,
          isMember: !!userMembership,
          userRole: userMembership?.role || null,
        };
      })
    );

    res.status(200).json({ success: true, count: clansWithMemberStatus.length, data: clansWithMemberStatus });
  } catch (error) {
    next(error);
  }
};

// @desc    Get clan details
// @route   GET /api/clans/:id
// @access  Private
exports.getClanById = async (req, res, next) => {
  try {
    const clan = await Clan.findByPk(req.params.id, {
      include: [
        { model: User, as: 'owner', attributes: ['id', 'name', 'profilePic'] },
      ],
    });

    if (!clan) {
      return next(new ErrorResponse('Clan not found', 404));
    }

    // Get members
    const members = await ClanMember.findAll({
      where: { clanId: clan.id },
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'profilePic', 'level', 'xp'] },
      ],
      order: [['role', 'ASC'], ['contribution', 'DESC']],
    });

    res.status(200).json({ success: true, data: { ...clan.dataValues, members } });
  } catch (error) {
    next(error);
  }
};

// @desc    Create clan
// @route   POST /api/clans
// @access  Private
exports.createClan = async (req, res, next) => {
  try {
    const { name, description, emblem, color } = req.body;

    if (!name) {
      return next(new ErrorResponse('Clan name is required', 400));
    }

    // Check if user is already in a clan
    const existingMembership = await ClanMember.findOne({
      where: { userId: req.user.id },
    });

    if (existingMembership) {
      return next(new ErrorResponse('You are already in a clan', 400));
    }

    // Check if name is taken
    const existingClan = await Clan.findOne({ where: { name } });
    if (existingClan) {
      return next(new ErrorResponse('Clan name already taken', 400));
    }

    const clan = await Clan.create({
      name,
      description: description || '',
      ownerId: req.user.id,
      emblem: emblem || '🛡️',
      color: color || '#4f46e5',
      memberCount: 1,
    });

    // Add owner as member
    await ClanMember.create({
      clanId: clan.id,
      userId: req.user.id,
      role: 'leader',
      contribution: 0,
    });

    // Update user's clanId
    await User.update({ clanId: clan.id }, { where: { id: req.user.id } });

    res.status(201).json({ success: true, data: clan });
  } catch (error) {
    next(error);
  }
};

// @desc    Join clan
// @route   POST /api/clans/:id/join
// @access  Private
exports.joinClan = async (req, res, next) => {
  try {
    const clan = await Clan.findByPk(req.params.id);

    if (!clan) {
      return next(new ErrorResponse('Clan not found', 404));
    }

    // Check if user is already in a clan
    const existingMembership = await ClanMember.findOne({
      where: { userId: req.user.id },
    });

    if (existingMembership) {
      return next(new ErrorResponse('You are already in a clan', 400));
    }

    // Check if clan is full
    if (clan.memberCount >= clan.maxMembers) {
      return next(new ErrorResponse('Clan is full', 400));
    }

    // Add as member
    await ClanMember.create({
      clanId: clan.id,
      userId: req.user.id,
      role: 'member',
      contribution: 0,
    });

    // Update counts atomically
    await Clan.increment('memberCount', { where: { id: clan.id } });

    // Update user's clanId
    await User.update({ clanId: clan.id }, { where: { id: req.user.id } });

    res.status(200).json({ success: true, data: { message: 'Joined clan successfully' } });
  } catch (error) {
    next(error);
  }
};

// @desc    Leave clan
// @route   POST /api/clans/:id/leave
// @access  Private
exports.leaveClan = async (req, res, next) => {
  try {
    const clan = await Clan.findByPk(req.params.id);

    if (!clan) {
      return next(new ErrorResponse('Clan not found', 404));
    }

    const membership = await ClanMember.findOne({
      where: { clanId: clan.id, userId: req.user.id },
    });

    if (!membership) {
      return next(new ErrorResponse('You are not a member of this clan', 400));
    }

    if (membership.role === 'leader') {
      return next(new ErrorResponse('Leader cannot leave clan. Transfer leadership first.', 400));
    }

    await membership.destroy();

    // Update counts atomically
    await Clan.decrement('memberCount', { where: { id: clan.id } });

    // Update user's clanId
    await User.update({ clanId: null }, { where: { id: req.user.id } });

    res.status(200).json({ success: true, data: { message: 'Left clan successfully' } });
  } catch (error) {
    next(error);
  }
};

// @desc    Get clan members
// @route   GET /api/clans/:id/members
// @access  Private
exports.getMembers = async (req, res, next) => {
  try {
    const members = await ClanMember.findAll({
      where: { clanId: req.params.id },
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'profilePic', 'level', 'xp', 'streak'] },
      ],
      order: [['role', 'ASC'], ['contribution', 'DESC']],
    });

    res.status(200).json({ success: true, count: members.length, data: members });
  } catch (error) {
    next(error);
  }
};

// @desc    Promote clan member
// @route   PUT /api/clans/:id/promote/:userId
// @access  Private
exports.promoteMember = async (req, res, next) => {
  try {
    const { role } = req.body;

    if (!['officer', 'member', 'leader'].includes(role)) {
      return next(new ErrorResponse('Invalid role', 400));
    }

    // Check if requester is clan leader
    const clan = await Clan.findByPk(req.params.id);
    if (!clan || clan.ownerId !== req.user.id) {
      return next(new ErrorResponse('Only clan leader can promote members', 403));
    }

    const membership = await ClanMember.findOne({
      where: { clanId: req.params.id, userId: req.params.userId },
    });

    if (!membership) {
      return next(new ErrorResponse('User not found in clan', 404));
    }

    // If promoting to leader, transfer ownership
    if (role === 'leader') {
      await Clan.update(
        { ownerId: req.params.userId },
        { where: { id: req.params.id } }
      );

      // Demote previous leader to officer
      await ClanMember.update(
        { role: 'officer' },
        { where: { clanId: req.params.id, userId: req.user.id } }
      );
    }

    membership.role = role;
    await membership.save();

    res.status(200).json({ success: true, data: membership });
  } catch (error) {
    next(error);
  }
};

// @desc    Send clan message
// @route   POST /api/clans/:id/message
// @access  Private
exports.sendClanMessage = async (req, res, next) => {
  try {
    const { content } = req.body;

    if (!content || content.trim().length === 0) {
      return next(new ErrorResponse('Message content is required', 400));
    }

    // Check if user is clan member
    const membership = await ClanMember.findOne({
      where: { clanId: req.params.id, userId: req.user.id },
    });

    if (!membership) {
      return next(new ErrorResponse('You are not a member of this clan', 403));
    }

    const message = await Message.create({
      senderId: req.user.id,
      clanId: req.params.id,
      content: content.trim(),
      type: 'clan',
    });

    res.status(201).json({ success: true, data: message });
  } catch (error) {
    next(error);
  }
};

// @desc    Get clan messages
// @route   GET /api/clans/:id/messages
// @access  Private
exports.getClanMessages = async (req, res, next) => {
  try {
    // Check if user is clan member
    const membership = await ClanMember.findOne({
      where: { clanId: req.params.id, userId: req.user.id },
    });

    if (!membership) {
      return next(new ErrorResponse('You are not a member of this clan', 403));
    }

    const messages = await Message.findAll({
      where: { clanId: req.params.id },
      include: [
        { model: User, as: 'sender', attributes: ['id', 'name', 'profilePic'] },
      ],
      order: [['createdAt', 'DESC']],
      limit: 100,
    });

    res.status(200).json({ success: true, count: messages.length, data: messages.reverse() });
  } catch (error) {
    next(error);
  }
};
