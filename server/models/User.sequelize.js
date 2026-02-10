const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const User = sequelize.define('User', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true,
    },
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  role: {
    // Keep legacy 'student' for backward compatibility, prefer 'customer' going forward
    type: DataTypes.ENUM('customer', 'student', 'creator', 'admin'),
    defaultValue: 'customer',
  },
  status: {
    type: DataTypes.ENUM('active', 'suspended'),
    defaultValue: 'active',
  },
  creatorApprovedAt: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  creatorRejectedReason: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  profilePic: {
    type: DataTypes.STRING,
    defaultValue: 'https://icon-library.com/images/anonymous-avatar-icon/anonymous-avatar-icon-25.jpg',
  },
  xp: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  level: {
    type: DataTypes.INTEGER,
    defaultValue: 1,
  },
  streak: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  lastLogin: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  achievements: {
    type: DataTypes.JSON,
    defaultValue: [],
  },
  totalWatchTime: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  missionsCompleted: {
    type: DataTypes.JSON,
    defaultValue: [],
  },
  // Currency for shop system
  coins: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  gems: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  dailyClaimed: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  lastDailyClaim: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  // Equipped items from shop
  equippedAvatar: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  equippedTitle: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  equippedTheme: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  // Clan membership
  clanId: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'Clans',
      key: 'id',
    },
  },
  resetPasswordToken: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  resetPasswordExpire: {
    type: DataTypes.DATE,
    allowNull: true,
  },
});

// Hash password before saving
User.beforeCreate(async (user) => {
  if (user.password) {
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(user.password, salt);
  }
});

User.beforeUpdate(async (user) => {
  if (user.changed('password')) {
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(user.password, salt);
  }
});

// Define associations (set up in models/index.js to avoid circular dependency)

// Instance methods
User.prototype.matchPasswords = async function (password) {
  return await bcrypt.compare(password, this.password);
};

User.prototype.getSignedToken = function () {
  return jwt.sign({ id: this.id }, process.env.JWT_SECRET, {
    expiresIn: `${process.env.JWT_EXPIRE || 24}h`,
  });
};

User.prototype.getResetPasswordToken = function () {
  const resetToken = crypto.randomBytes(20).toString('hex');
  this.resetPasswordToken = crypto
    .createHash('sha256')
    .update(resetToken)
    .digest('hex');
  this.resetPasswordExpire = new Date(Date.now() + 10 * 60 * 1000);
  return resetToken;
};

User.prototype.addXP = async function (amount) {
  this.xp += amount;
  
  // Level up logic: every 1000 XP = 1 level
  const newLevel = Math.floor(this.xp / 1000) + 1;
  if (newLevel > this.level) {
    this.level = newLevel;
  }
  
  await this.save();
  return this.level;
};

User.prototype.updateStreak = async function () {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  if (!this.lastLogin) {
    this.streak = 1;
  } else {
    const lastLogin = new Date(this.lastLogin);
    lastLogin.setHours(0, 0, 0, 0);
    
    const dayDiff = Math.floor((today - lastLogin) / (1000 * 60 * 60 * 24));
    
    if (dayDiff === 1) {
      this.streak += 1;
    } else if (dayDiff > 1) {
      this.streak = 1;
    }
  }
  
  this.lastLogin = new Date();
  await this.save();
};

module.exports = User;
