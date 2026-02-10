const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Mission = sequelize.define('Mission', {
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
  subject: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      isIn: [['Mathematics', 'Physics', 'Chemistry', 'Biology', 'Computer Science', 'History', 'Geography', 'Literature']],
    },
  },
  difficulty: {
    type: DataTypes.STRING,
    defaultValue: 'Beginner',
    validate: {
      isIn: [['Beginner', 'Intermediate', 'Advanced', 'Expert']],
    },
  },
  videoUrl: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  duration: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  xpReward: {
    type: DataTypes.INTEGER,
    defaultValue: 100,
  },
  prerequisites: {
    type: DataTypes.JSON,
    defaultValue: [],
  },
  order: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  // Quest Map fields
  zone: {
    type: DataTypes.STRING,
    defaultValue: 'forest',
    validate: {
      isIn: [['forest', 'mountain', 'sky', 'castle', 'volcano', 'ocean', 'dark']],
    },
  },
  isBossMission: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  positionX: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: 'X position on quest map',
  },
  positionY: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: 'Y position on quest map',
  },
  secretPath: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: 'Is this mission on a secret unlockable path?',
  },
  secretRequirement: {
    type: DataTypes.JSON,
    defaultValue: null,
    comment: 'Achievement required to unlock this secret path',
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
  workflowStatus: {
    type: DataTypes.ENUM('draft', 'pending_review', 'revision_required', 'published', 'rejected'),
    defaultValue: 'published',
  },
  submittedAt: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  approvedAt: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  lastReviewAt: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  // Track who created this mission
  createdBy: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'Users',
      key: 'id',
    },
  },
});

module.exports = Mission;
