const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const User = require('./User.sequelize');

const Clan = sequelize.define('Clan', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  ownerId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'Users',
      key: 'id',
    },
  },
  emblem: {
    type: DataTypes.STRING,
    defaultValue: '🛡️',
  },
  color: {
    type: DataTypes.STRING,
    defaultValue: '#4f46e5',
  },
  totalXp: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  memberCount: {
    type: DataTypes.INTEGER,
    defaultValue: 1,
  },
  level: {
    type: DataTypes.INTEGER,
    defaultValue: 1,
  },
  maxMembers: {
    type: DataTypes.INTEGER,
    defaultValue: 50,
  },
});

// Define relationships
Clan.belongsTo(User, { foreignKey: 'ownerId', as: 'owner' });
User.hasMany(Clan, { foreignKey: 'ownerId', as: 'ownedClans' });

module.exports = Clan;
