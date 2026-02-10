const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const User = require('./User.sequelize');
const Challenge = require('./Challenge');

const UserChallenge = sequelize.define('UserChallenge', {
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
  challengeId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'Challenges',
      key: 'id',
    },
  },
  status: {
    type: DataTypes.ENUM('in_progress', 'completed', 'claimed'),
    defaultValue: 'in_progress',
  },
  progress: {
    type: DataTypes.JSON,
    defaultValue: {},
    comment: 'Track progress towards challenge requirement',
  },
  completedAt: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  claimedAt: {
    type: DataTypes.DATE,
    allowNull: true,
  },
});

// Define relationships
User.hasMany(UserChallenge, { foreignKey: 'userId', as: 'userChallenges' });
UserChallenge.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Challenge.hasMany(UserChallenge, { foreignKey: 'challengeId', as: 'userChallenges' });
UserChallenge.belongsTo(Challenge, { foreignKey: 'challengeId', as: 'challenge' });

module.exports = UserChallenge;
