const { ShopItem, UserInventory, User } = require('../models');
const ErrorResponse = require('../utils/errorResponse');
const { Op } = require('sequelize');

// @desc    Get all shop items
// @route   GET /api/shop/items
// @access  Private
exports.getItems = async (req, res, next) => {
  try {
    const { category, rarity } = req.query;

    const where = { active: true };
    if (category) where.category = category;
    if (rarity) where.rarity = rarity;

    // Filter out limited items that have expired
    const now = new Date();
    const [regularItems, limitedItems] = await Promise.all([
      ShopItem.findAll({
        where: { ...where, limited: false },
        order: [['rarity', 'ASC'], ['costCoins', 'ASC']],
      }),
      ShopItem.findAll({
        where: {
          ...where,
          limited: true,
          [Op.or]: [
            { availableUntil: null },
            { availableUntil: { [Op.gte]: now } },
          ],
        },
        order: [['availableUntil', 'ASC']],
      }),
    ]);

    const allItems = [...regularItems, ...limitedItems];

    // Mark user's owned items
    const userInventory = await UserInventory.findAll({
      where: { userId: req.user.id },
      attributes: ['itemId'],
    });

    const ownedItemIds = userInventory.map((item) => item.itemId);

    const itemsWithOwnership = allItems.map((item) => ({
      ...item.dataValues,
      owned: ownedItemIds.includes(item.id),
    }));

    res.status(200).json({ success: true, count: itemsWithOwnership.length, data: itemsWithOwnership });
  } catch (error) {
    next(error);
  }
};

// @desc    Purchase shop item
// @route   POST /api/shop/purchase/:id
// @access  Private
exports.purchaseItem = async (req, res, next) => {
  try {
    const item = await ShopItem.findByPk(req.params.id);

    if (!item || !item.active) {
      return next(new ErrorResponse('Item not found', 404));
    }

    // Check if already owned
    const existing = await UserInventory.findOne({
      where: { userId: req.user.id, itemId: item.id },
    });

    if (existing) {
      return next(new ErrorResponse('Item already owned', 400));
    }

    // Check limited availability
    if (item.limited && item.stock !== null && item.stock <= 0) {
      return next(new ErrorResponse('Item out of stock', 400));
    }

    if (item.limited && item.availableUntil && new Date(item.availableUntil) < new Date()) {
      return next(new ErrorResponse('Item no longer available', 400));
    }

    // Check user has enough currency
    const user = await User.findByPk(req.user.id);

    if (item.costCoins > 0 && user.coins < item.costCoins) {
      return next(new ErrorResponse('Not enough coins', 400));
    }

    if (item.costGems > 0 && user.gems < item.costGems) {
      return next(new ErrorResponse('Not enough gems', 400));
    }

    // Deduct currency
    await User.update(
      {
        coins: user.coins - item.costCoins,
        gems: user.gems - item.costGems,
      },
      { where: { id: req.user.id } }
    );

    // Add to inventory
    const inventoryItem = await UserInventory.create({
      userId: req.user.id,
      itemId: item.id,
      equipped: false,
    });

    // Reduce stock if limited
    if (item.limited && item.stock !== null) {
      await ShopItem.update(
        { stock: item.stock - 1 },
        { where: { id: item.id } }
      );
    }

    res.status(201).json({ success: true, data: inventoryItem });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user inventory
// @route   GET /api/shop/inventory
// @access  Private
exports.getInventory = async (req, res, next) => {
  try {
    const inventory = await UserInventory.findAll({
      where: { userId: req.user.id },
      include: [{ model: ShopItem, as: 'item' }],
      order: [['purchasedAt', 'DESC']],
    });

    res.status(200).json({ success: true, count: inventory.length, data: inventory });
  } catch (error) {
    next(error);
  }
};

// @desc    Equip item
// @route   PUT /api/shop/equip/:id
// @access  Private
exports.equipItem = async (req, res, next) => {
  try {
    const inventoryItem = await UserInventory.findOne({
      where: { id: req.params.id, userId: req.user.id },
      include: [{ model: ShopItem, as: 'item' }],
    });

    if (!inventoryItem) {
      return next(new ErrorResponse('Item not found in inventory', 404));
    }

    const item = inventoryItem.item;
    const category = item.category;

    // Unequip current item of same category
    // Find all equipped items of same category
    const equippedItems = await UserInventory.findAll({
      where: { userId: req.user.id, equipped: true },
      include: [{ model: ShopItem, as: 'item' }],
    });

    for (const invItem of equippedItems) {
      if (invItem.item && invItem.item.category === category && invItem.id !== req.params.id) {
        invItem.equipped = false;
        await invItem.save();
      }
    }

    // Equip this item
    inventoryItem.equipped = true;
    await inventoryItem.save();

    // Update user equipped field
    const updateData = {};
    switch (category) {
      case 'avatar':
        updateData.equippedAvatar = item.name;
        break;
      case 'title':
        updateData.equippedTitle = item.name;
        break;
      case 'theme':
        updateData.equippedTheme = item.metaData?.theme || item.name;
        break;
    }

    if (Object.keys(updateData).length > 0) {
      await User.update(updateData, { where: { id: req.user.id } });
    }

    res.status(200).json({ success: true, data: inventoryItem });
  } catch (error) {
    next(error);
  }
};

// @desc    Unequip item
// @route   PUT /api/shop/unequip/:id
// @access  Private
exports.unequipItem = async (req, res, next) => {
  try {
    const inventoryItem = await UserInventory.findOne({
      where: { id: req.params.id, userId: req.user.id, equipped: true },
      include: [{ model: ShopItem, as: 'item' }],
    });

    if (!inventoryItem) {
      return next(new ErrorResponse('Item not equipped', 404));
    }

    inventoryItem.equipped = false;
    await inventoryItem.save();

    // Clear user equipped field
    const item = inventoryItem.item;
    const updateData = {};
    switch (item.category) {
      case 'avatar':
        updateData.equippedAvatar = null;
        break;
      case 'title':
        updateData.equippedTitle = null;
        break;
      case 'theme':
        updateData.equippedTheme = null;
        break;
    }

    if (Object.keys(updateData).length > 0) {
      await User.update(updateData, { where: { id: req.user.id } });
    }

    res.status(200).json({ success: true, data: inventoryItem });
  } catch (error) {
    next(error);
  }
};
