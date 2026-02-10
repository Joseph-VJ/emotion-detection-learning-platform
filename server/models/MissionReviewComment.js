const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const MissionReviewComment = sequelize.define('MissionReviewComment', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  missionId: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  adminId: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  creatorId: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  timestampSec: {
    type: DataTypes.INTEGER,
    allowNull: true,
    defaultValue: null,
  },
  issueType: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'general',
  },
  comment: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  severity: {
    type: DataTypes.ENUM('low', 'medium', 'high'),
    defaultValue: 'medium',
  },
});

module.exports = MissionReviewComment;
