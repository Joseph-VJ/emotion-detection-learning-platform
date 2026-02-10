const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const User = require('./User.sequelize');
const Mission = require('./Mission.sequelize');

const EngagementLog = sequelize.define('EngagementLog', {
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
  sessionId: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  emotion: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      isIn: [['happy', 'sad', 'angry', 'fear', 'surprise', 'disgust', 'neutral']],
    },
  },
  confidence: {
    type: DataTypes.FLOAT,
    allowNull: false,
    validate: {
      min: 0,
      max: 1,
    },
  },
  score: {
    type: DataTypes.FLOAT,
    allowNull: false,
    validate: {
      min: 0,
      max: 1,
    },
  },
  videoTimestamp: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
  },
  interventionTriggered: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  interventionType: {
    type: DataTypes.STRING,
    defaultValue: 'none',
    validate: {
      isIn: [['rewind', 'pause', 'encourage', 'none']],
    },
  },
});

// Define associations
EngagementLog.belongsTo(User, { foreignKey: 'userId', as: 'user' });
EngagementLog.belongsTo(Mission, { foreignKey: 'missionId', as: 'mission' });
User.hasMany(EngagementLog, { foreignKey: 'userId', as: 'engagementLogs' });
Mission.hasMany(EngagementLog, { foreignKey: 'missionId', as: 'engagementLogs' });

// Static method to get emotion analytics
EngagementLog.getEmotionStats = async function (userId, missionId) {
  const logs = await this.findAll({
    where: { userId, missionId },
    attributes: [
      'emotion',
      [sequelize.fn('COUNT', sequelize.col('emotion')), 'count'],
      [sequelize.fn('AVG', sequelize.col('confidence')), 'avgConfidence'],
      [sequelize.fn('AVG', sequelize.col('score')), 'avgScore'],
    ],
    group: ['emotion'],
  });

  return logs;
};

module.exports = EngagementLog;
