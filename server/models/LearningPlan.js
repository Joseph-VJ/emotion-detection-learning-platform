const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const LearningPlan = sequelize.define('LearningPlan', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    unique: true,
  },
  goalType: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'skill_growth',
  },
  weeklyMinutes: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 180,
  },
  targetSubjects: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: [],
  },
  planJson: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: {},
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
});

module.exports = LearningPlan;
