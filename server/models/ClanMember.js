const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const User = require('./User.sequelize');
const Clan = require('./Clan');

const ClanMember = sequelize.define('ClanMember', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  clanId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'Clans',
      key: 'id',
    },
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'Users',
      key: 'id',
    },
  },
  role: {
    type: DataTypes.ENUM('leader', 'officer', 'member'),
    defaultValue: 'member',
  },
  joinedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  contribution: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: 'XP contributed to clan',
  },
});

// Define relationships
Clan.hasMany(ClanMember, { foreignKey: 'clanId', as: 'members' });
ClanMember.belongsTo(Clan, { foreignKey: 'clanId', as: 'clan' });

User.hasMany(ClanMember, { foreignKey: 'userId', as: 'clanMemberships' });
ClanMember.belongsTo(User, { foreignKey: 'userId', as: 'user' });

module.exports = ClanMember;
