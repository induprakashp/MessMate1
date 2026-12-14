const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const config = require('../config/env');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendPasswordResetEmail } = require('../services/emailService');

function signToken(user, rememberMe = false) {
  const expiresIn = rememberMe ? '30d' : config.jwtExpiresIn;
  return jwt.sign({ id: user._id, role: user.role }, config.jwtSecret, { expiresIn });
}

function setAuthCookie(res, token, rememberMe = false) {
  const maxAgeMs = rememberMe ? 30 * 24 * 60 * 60 * 1000 : 7 * 24 * 60 * 60 * 1000;
  res.cookie('messmate_token', token, {
    httpOnly: true,
    secure: config.isProd,
    sameSite: config.isProd ? 'none' : 'lax',
    maxAge: maxAgeMs,
  });
}

const register = asyncHandler(async (req, res, next) => {
  const { name, studentId, email, phone, hostel, roomNumber, password } = req.body;

  const normalizedEmail = email.toLowerCase().trim();
  const normalizedStudentId = studentId.toUpperCase().trim();

  const existingEmail = await User.findOne({ email: normalizedEmail });
  if (existingEmail) {
    return next(new AppError('An account with this email address already exists.', 409));
  }

  const existingStudentId = await User.findOne({ studentId: normalizedStudentId });
  if (existingStudentId) {
    return next(new AppError('This Student ID / Roll Number is already registered.', 409));
  }

  const passwordHash = await bcrypt.hash(password, 12);

  // Public registration always creates a student account
  const user = await User.create({
    name: name.trim(),
    studentId: normalizedStudentId,
    email: normalizedEmail,
    phone: phone ? phone.trim() : '',
    hostel: hostel.trim(),
    roomNumber: roomNumber ? roomNumber.trim() : '',
    passwordHash,
    role: 'student',
  });

  const token = signToken(user, false);
  setAuthCookie(res, token, false);

  res.status(201).json({
    success: true,
    message: 'Student account registered successfully.',
    data: {
      token,
      user: user.toSafeObject(),
    },
  });
});

const login = asyncHandler(async (req, res, next) => {
  const { identifier, email, password, rememberMe } = req.body;
  const loginValue = (identifier || email || '').trim();

  if (!loginValue || !password) {
    return next(new AppError('Email / Student ID and password are required.', 400));
  }

  const query = loginValue.includes('@')
    ? { email: loginValue.toLowerCase() }
    : { studentId: loginValue.toUpperCase() };

  const user = await User.findOne(query).select('+passwordHash');

  if (!user || !(await user.comparePassword(password))) {
    return next(new AppError('Invalid credentials. Please check your login details.', 401));
  }

  if (user.role !== 'student') {
    return next(
      new AppError('Management accounts must sign in through the Management Login portal.', 403)
    );
  }

  if (!user.isActive) {
    return next(new AppError('This account has been deactivated. Contact hostel administration.', 403));
  }

  const token = signToken(user, Boolean(rememberMe));
  setAuthCookie(res, token, Boolean(rememberMe));

  res.status(200).json({
    success: true,
    message: 'Logged in successfully.',
    data: {
      token,
      user: user.toSafeObject(),
    },
  });
});

const managementLogin = asyncHandler(async (req, res, next) => {
  const { email, password, rememberMe } = req.body;

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+passwordHash');

  if (!user || !(await user.comparePassword(password))) {
    return next(new AppError('Invalid management email or password.', 401));
  }

  if (user.role !== 'management') {
    return next(new AppError('Access denied. This portal is restricted to hostel management.', 403));
  }

  if (!user.isActive) {
    return next(new AppError('This management account is deactivated.', 403));
  }

  const token = signToken(user, Boolean(rememberMe));
  setAuthCookie(res, token, Boolean(rememberMe));

  res.status(200).json({
    success: true,
    message: 'Management login successful.',
    data: {
      token,
      user: user.toSafeObject(),
    },
  });
});

const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      user: req.user.toSafeObject(),
    },
  });
});

const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email: email.toLowerCase().trim() });

  let devResetInfo = null;

  if (user && user.isActive) {
    const rawToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');

    user.resetPasswordTokenHash = hashedToken;
    user.resetPasswordExpires = new Date(Date.now() + 30 * 60 * 1000);
    await user.save({ validateBeforeSave: false });

    const resetUrl = `${config.clientUrl.replace(/\/$/, '')}/reset-password/${rawToken}`;
    const delivery = await sendPasswordResetEmail({
      to: user.email,
      name: user.name,
      resetUrl,
    });

    if (!config.isProd && !delivery.deliveredViaSmtp && config.nodeEnv !== 'test') {
      devResetInfo = {
        note: 'Development mode: SMTP is not configured, so the reset link is logged on the server console.',
      };
    }
  }

  // Always return a generic message to avoid account enumeration and never expose reset tokens
  res.status(200).json({
    success: true,
    message:
      'If an account with that email exists, password reset instructions have been sent.',
    ...(devResetInfo ? { devInfo: devResetInfo } : {}),
  });
});

const resetPassword = asyncHandler(async (req, res, next) => {
  const { token, password } = req.body;

  if (!token || !password) {
    return next(new AppError('Reset token and new password are required.', 400));
  }

  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

  const user = await User.findOne({
    resetPasswordTokenHash: hashedToken,
    resetPasswordExpires: { $gt: new Date() },
  }).select('+resetPasswordTokenHash +resetPasswordExpires');

  if (!user) {
    return next(new AppError('Password reset token is invalid or has expired.', 400));
  }

  user.passwordHash = await bcrypt.hash(password, 12);
  user.resetPasswordTokenHash = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Password has been reset successfully. You can now log in.',
  });
});

const logout = asyncHandler(async (req, res) => {
  res.clearCookie('messmate_token', {
    httpOnly: true,
    secure: config.isProd,
    sameSite: config.isProd ? 'none' : 'lax',
  });

  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
});

module.exports = {
  register,
  login,
  managementLogin,
  getMe,
  forgotPassword,
  resetPassword,
  logout,
};
