const User = require("../models/User.sequelize");
const ErrorResponse = require("../utils/errorResponse");
const crypto = require('crypto');
const { Op } = require('sequelize');

const normalizeRole = (role) => {
  if (!role) return 'customer';
  const normalized = String(role).toLowerCase().trim();
  if (normalized === 'student') return 'customer';
  return normalized;
};

const serializeUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: normalizeRole(user.role),
  status: user.status,
  xp: user.xp,
  level: user.level,
  streak: user.streak,
  achievements: user.achievements,
  coins: user.coins,
  gems: user.gems,
  equippedAvatar: user.equippedAvatar,
  equippedTitle: user.equippedTitle,
  equippedTheme: user.equippedTheme,
  missionsCompleted: user.missionsCompleted,
  lastLogin: user.lastLogin,
});

// Register user
exports.register = async (req, res, next) => {
  const { name, email, password, role } = req.body;

  try {
    // Public registration only allows customer/creator; admin must be provisioned manually.
    const requestedRole = normalizeRole(role);
    const safeRole = ['customer', 'creator'].includes(requestedRole) ? requestedRole : 'customer';

    const user = await User.create({
      name,
      email,
      password,
      role: safeRole,
    });

    // Update streak on first login
    await user.updateStreak();

    sendToken(user, 201, res);
  } catch (error) {
    next(error);
  }
};

// Login user
exports.login = async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(new ErrorResponse("Please provide an email and password", 400));
  }

  try {
    const user = await User.findOne({ where: { email } });

    if (!user) {
      return next(new ErrorResponse("Invalid credentials", 401));
    }

    const isMatch = await user.matchPasswords(password);

    if (!isMatch) {
      return next(new ErrorResponse("Invalid credentials", 401));
    }

    // Update streak
    await user.updateStreak();

    sendToken(user, 200, res);
  } catch (error) {
    next(error);
  }
};

// Get current authenticated user
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id);

    if (!user) {
      return next(new ErrorResponse("User not found", 404));
    }

    res.status(200).json({
      success: true,
      user: serializeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

// Update current user profile
exports.updateProfile = async (req, res, next) => {
  try {
    const { name, email } = req.body;
    const user = await User.findByPk(req.user.id);

    if (!user) {
      return next(new ErrorResponse("User not found", 404));
    }

    const updateData = {};

    if (name !== undefined) {
      const trimmedName = String(name).trim();
      if (!trimmedName) {
        return next(new ErrorResponse("Name cannot be empty", 400));
      }
      updateData.name = trimmedName;
    }

    if (email !== undefined) {
      const normalizedEmail = String(email).trim().toLowerCase();
      if (!normalizedEmail) {
        return next(new ErrorResponse("Email cannot be empty", 400));
      }

      const existing = await User.findOne({
        where: {
          email: normalizedEmail,
          id: { [Op.ne]: user.id },
        },
      });

      if (existing) {
        return next(new ErrorResponse("Email is already in use", 409));
      }

      updateData.email = normalizedEmail;
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(200).json({
        success: true,
        user: serializeUser(user),
      });
    }

    await user.update(updateData);

    res.status(200).json({
      success: true,
      user: serializeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

// Change current user password
exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return next(new ErrorResponse("Current and new passwords are required", 400));
    }

    if (String(newPassword).length < 6) {
      return next(new ErrorResponse("New password must be at least 6 characters", 400));
    }

    const user = await User.findByPk(req.user.id);

    if (!user) {
      return next(new ErrorResponse("User not found", 404));
    }

    const isMatch = await user.matchPasswords(currentPassword);
    if (!isMatch) {
      return next(new ErrorResponse("Current password is incorrect", 401));
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: "Password updated successfully",
    });
  } catch (error) {
    next(error);
  }
};

// Forgot password
exports.forgotPassword = async (req, res, next) => {
  const { email } = req.body;

  try {
    const user = await User.findOne({ where: { email } });

    if (!user) {
      return next(new ErrorResponse("Email could not be sent", 404));
    }

    user.getResetPasswordToken();

    await user.save();

    // Never return reset token in API response.
    res.status(200).json({
      success: true,
      message: "Password reset instructions generated",
    });
  } catch (error) {
    next(error);
  }
};

// Reset password
exports.resetPassword = async (req, res, next) => {
  const hashedToken = crypto
    .createHash('sha256')
    .update(req.params.resetToken)
    .digest('hex');

  try {
    const user = await User.findOne({
      where: {
        resetPasswordToken: hashedToken,
        resetPasswordExpire: { [Op.gt]: new Date() },
      },
    });

    if (!user) {
      return next(new ErrorResponse("Invalid reset token", 400));
    }

    user.password = req.body.password;
    user.resetPasswordToken = null;
    user.resetPasswordExpire = null;

    await user.save();

    res.status(201).json({
      success: true,
      message: "Password updated successfully",
    });
  } catch (error) {
    next(error);
  }
};

// Helper function to send JWT token
const sendToken = (user, statusCode, res) => {
  const token = user.getSignedToken();

  res.status(statusCode).json({
    success: true,
    token,
    user: serializeUser(user),
  });
};
