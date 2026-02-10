const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const User = require('./User.sequelize');
const Achievement = require('./Achievement');

const UserAchievement = sequelize.define('UserAchievement', {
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
  achievementId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'Achievements',
      key: 'id',
    },
  },
  unlockedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  progress: {
    type: DataTypes.JSON,
    defaultValue: {},
    comment: 'For partial achievements { completed: 5, total: 10 }',
  },
  showcase: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: 'Display on profile',
  },
});

// Define relationships
User.hasMany(UserAchievement, { foreignKey: 'userId', as: 'userAchievements' });
UserAchievement.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Achievement.hasMany(UserAchievement, { foreignKey: 'achievementId', as: 'userAchievements' });
UserAchievement.belongsTo(Achievement, { foreignKey: 'achievementId', as: 'achievement' });

module.exports = UserAchievement;
