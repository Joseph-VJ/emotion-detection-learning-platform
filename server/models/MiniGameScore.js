const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const User = require('./User.sequelize');

const MiniGameScore = sequelize.define('MiniGameScore', {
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
  gameType: {
    type: DataTypes.ENUM('reaction', 'quiz', 'memory', 'focus', 'emotion'),
    allowNull: false,
  },
  score: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  accuracy: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
  },
  xpEarned: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  coinsEarned: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  duration: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: 'Seconds played',
  },
  playedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
});

// Define relationships
User.hasMany(MiniGameScore, { foreignKey: 'userId', as: 'gameScores' });
MiniGameScore.belongsTo(User, { foreignKey: 'userId', as: 'user' });

module.exports = MiniGameScore;
