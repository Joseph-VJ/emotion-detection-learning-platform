const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const User = require('./User.sequelize');
const ShopItem = require('./ShopItem');

const UserInventory = sequelize.define('UserInventory', {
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
  itemId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'ShopItems',
      key: 'id',
    },
  },
  purchasedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  equipped: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
});

// Define relationships
User.hasMany(UserInventory, { foreignKey: 'userId', as: 'inventory' });
UserInventory.belongsTo(User, { foreignKey: 'userId', as: 'user' });

ShopItem.hasMany(UserInventory, { foreignKey: 'itemId', as: 'inventories' });
UserInventory.belongsTo(ShopItem, { foreignKey: 'itemId', as: 'item' });

module.exports = UserInventory;
