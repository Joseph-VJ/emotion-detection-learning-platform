const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const ShopItem = sequelize.define('ShopItem', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  category: {
    type: DataTypes.ENUM('avatar', 'title', 'theme', 'effect', 'card', 'emote'),
    allowNull: false,
  },
  costCoins: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  costGems: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  icon: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  rarity: {
    type: DataTypes.ENUM('common', 'rare', 'epic', 'legendary'),
    defaultValue: 'common',
  },
  limited: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: 'Limited time item',
  },
  stock: {
    type: DataTypes.INTEGER,
    defaultValue: null,
    comment: 'null = unlimited',
  },
  availableUntil: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
  metaData: {
    type: DataTypes.JSON,
    defaultValue: {},
    comment: 'Item-specific data (colors, effects, etc.)',
  },
});

module.exports = ShopItem;
