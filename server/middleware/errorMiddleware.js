const multer = require('multer');
const config = require('../config/env');
const AppError = require('../utils/AppError');

const notFoundHandler = (req, res, next) => {
  next(new AppError(`Route not found: ${req.originalUrl}`, 404));
};

// eslint-disable-next-line no-unused-vars
const globalErrorHandler = (err, req, res, next) => {
  let error = err;

  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      error = new AppError('Image file size must not exceed 5 MB.', 400);
    } else {
      error = new AppError(err.message || 'File upload error.', 400);
    }
  } else if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((val) => val.message);
    error = new AppError(messages[0] || 'Validation failed.', 400);
  } else if (err.name === 'CastError') {
    error = new AppError(`Invalid ${err.path}: ${err.value}`, 400);
  } else if (err.code === 11000) {
    const keys = Object.keys(err.keyPattern || {});
    if (keys.includes('studentId') && keys.includes('mealId')) {
      error = new AppError('You have already submitted feedback for this meal.', 409);
    } else if (keys.includes('email')) {
      error = new AppError('An account with this email already exists.', 409);
    } else if (keys.includes('studentId')) {
      error = new AppError('A student with this Student ID / Roll Number is already registered.', 409);
    } else {
      error = new AppError('Duplicate value violates unique constraint.', 409);
    }
  }

  const statusCode = error.statusCode || 500;
  const message =
    statusCode === 500 && config.isProd
      ? 'An unexpected server error occurred. Please try again later.'
      : error.message || 'Internal server error';

  if (statusCode >= 500 && config.nodeEnv !== 'test') {
    console.error('[ERROR]', err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(error.errors ? { errors: error.errors } : {}),
  });
};

module.exports = {
  notFoundHandler,
  globalErrorHandler,
};
