const bcrypt = require('bcryptjs');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const getProfile = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      user: req.user.toSafeObject(),
    },
  });
});

const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, hostel, roomNumber } = req.body;

  const updates = {};
  if (typeof name === 'string' && name.trim()) {
    updates.name = name.trim();
  }
  if (typeof phone === 'string') {
    updates.phone = phone.trim();
  }

  // Only student accounts store hostel and roomNumber; role and studentId are never editable here
  if (req.user.role === 'student') {
    if (typeof hostel === 'string' && hostel.trim()) {
      updates.hostel = hostel.trim();
    }
    if (typeof roomNumber === 'string') {
      updates.roomNumber = roomNumber.trim();
    }
  }

  const updated = await User.findByIdAndUpdate(
    req.user._id,
    { $set: updates },
    { returnDocument: 'after', runValidators: true }
  );

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    data: {
      user: updated.toSafeObject(),
    },
  });
});

const changePassword = asyncHandler(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+passwordHash');
  if (!user || !(await user.comparePassword(currentPassword))) {
    return next(new AppError('Current password is incorrect.', 400));
  }

  if (currentPassword === newPassword) {
    return next(new AppError('New password must be different from your current password.', 400));
  }

  user.passwordHash = await bcrypt.hash(newPassword, 12);
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Password changed successfully.',
  });
});

module.exports = {
  getProfile,
  updateProfile,
  changePassword,
};
