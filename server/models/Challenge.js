const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Challenge = sequelize.define('Challenge', {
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
  type: {
    type: DataTypes.ENUM('daily', 'weekly', 'event'),
    allowNull: false,
    defaultValue: 'daily',
  },
  requirement: {
    type: DataTypes.JSON,
    allowNull: false,
    comment: '{ type: "mission_focus", value: 90 }',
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
  difficulty: {
    type: DataTypes.ENUM('easy', 'medium', 'hard'),
    defaultValue: 'medium',
  },
  active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
  startDate: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  endDate: {
    type: DataTypes.DATE,
    allowNull: true,
  },
});

module.exports = Challenge;
