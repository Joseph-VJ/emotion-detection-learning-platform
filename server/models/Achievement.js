const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Achievement = sequelize.define('Achievement', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  category: {
    type: DataTypes.ENUM('learning', 'social', 'streak', 'secret', 'emotion'),
    allowNull: false,
    defaultValue: 'learning',
  },
  rarity: {
    type: DataTypes.ENUM('common', 'rare', 'epic', 'legendary'),
    defaultValue: 'common',
  },
  requirement: {
    type: DataTypes.JSON,
    allowNull: false,
    comment: '{ type: "missions_complete", value: 10 }',
  },
  xpReward: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  coinReward: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  gemReward: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  icon: {
    type: DataTypes.STRING,
    defaultValue: '🏆',
  },
  secret: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: 'Hidden until unlocked',
  },
  active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
});

module.exports = Achievement;
