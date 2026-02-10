const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const CreatorApplication = sequelize.define('CreatorApplication', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  portfolioUrl: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  linkedinUrl: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  primaryStack: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  bio: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM('pending', 'approved', 'rejected'),
    defaultValue: 'pending',
  },
  adminFeedback: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  reviewedBy: {
    type: DataTypes.UUID,
    allowNull: true,
  },
  reviewedAt: {
    type: DataTypes.DATE,
    allowNull: true,
  },
});

module.exports = CreatorApplication;
