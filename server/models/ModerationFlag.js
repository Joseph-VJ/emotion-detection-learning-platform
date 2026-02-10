const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const ModerationFlag = sequelize.define('ModerationFlag', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  targetType: {
    type: DataTypes.ENUM('user', 'mission', 'message'),
    allowNull: false,
  },
  targetId: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  reason: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  severity: {
    type: DataTypes.ENUM('low', 'medium', 'high'),
    defaultValue: 'medium',
  },
  status: {
    type: DataTypes.ENUM('open', 'resolved', 'escalated'),
    defaultValue: 'open',
  },
  resolvedBy: {
    type: DataTypes.UUID,
    allowNull: true,
  },
});

module.exports = ModerationFlag;
