const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const User = require('./User.sequelize');
const Mission = require('./Mission.sequelize');

const LearningNote = sequelize.define('LearningNote', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'Users',
      key: 'id',
    },
  },
  missionId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'Missions',
      key: 'id',
    },
  },
  content: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  videoTimestamp: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: 'Seconds into the video',
  },
  screenshotUrl: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  emotion: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: 'User mood while noting',
  },
  tags: {
    type: DataTypes.JSON,
    defaultValue: [],
  },
});

// Define relationships
User.hasMany(LearningNote, { foreignKey: 'userId', as: 'notes' });
LearningNote.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Mission.hasMany(LearningNote, { foreignKey: 'missionId', as: 'notes' });
LearningNote.belongsTo(Mission, { foreignKey: 'missionId', as: 'mission' });

module.exports = LearningNote;
