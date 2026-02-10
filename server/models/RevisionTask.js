const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const RevisionTask = sequelize.define('RevisionTask', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  missionId: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  sourceEmotion: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'neutral',
  },
  sourceTimestamp: {
    type: DataTypes.FLOAT,
    allowNull: false,
    defaultValue: 0,
  },
  prompt: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM('todo', 'in_progress', 'done'),
    defaultValue: 'todo',
  },
});

module.exports = RevisionTask;
