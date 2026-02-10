const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const User = require('./User.sequelize');
const Clan = require('./Clan');

const Message = sequelize.define('Message', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  senderId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'Users',
      key: 'id',
    },
  },
  receiverId: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'Users',
      key: 'id',
    },
    comment: 'null = clan message',
  },
  clanId: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'Clans',
      key: 'id',
    },
  },
  content: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  type: {
    type: DataTypes.ENUM('direct', 'clan', 'system'),
    defaultValue: 'direct',
  },
  read: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
});

// Define relationships
User.hasMany(Message, { foreignKey: 'senderId', as: 'sentMessages' });
Message.belongsTo(User, { foreignKey: 'senderId', as: 'sender' });

User.hasMany(Message, { foreignKey: 'receiverId', as: 'receivedMessages' });
Message.belongsTo(User, { foreignKey: 'receiverId', as: 'receiver' });

Clan.hasMany(Message, { foreignKey: 'clanId', as: 'messages' });
Message.belongsTo(Clan, { foreignKey: 'clanId', as: 'clan' });

module.exports = Message;
