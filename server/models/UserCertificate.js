const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const UserCertificate = sequelize.define('UserCertificate', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  missionId: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  certificateCode: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  issuedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  snapshotJson: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: {},
  },
});

module.exports = UserCertificate;
