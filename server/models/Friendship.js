const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const User = require('./User.sequelize');

const Friendship = sequelize.define('Friendship', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  user1Id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'Users',
      key: 'id',
    },
  },
  user2Id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'Users',
      key: 'id',
    },
  },
  status: {
    type: DataTypes.ENUM('pending', 'accepted', 'blocked'),
    defaultValue: 'pending',
  },
  initiatedBy: {
    type: DataTypes.UUID,
    allowNull: false,
    comment: 'Who sent the friend request',
  },
});

// Define relationships
User.hasMany(Friendship, { foreignKey: 'user1Id', as: 'friendshipsInitiated' });
User.hasMany(Friendship, { foreignKey: 'user2Id', as: 'friendshipsReceived' });

// Reverse relationships for includes
Friendship.belongsTo(User, { foreignKey: 'user1Id', as: 'user1' });
Friendship.belongsTo(User, { foreignKey: 'user2Id', as: 'user2' });

module.exports = Friendship;
