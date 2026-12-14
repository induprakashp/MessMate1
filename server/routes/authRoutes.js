const express = require('express');
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');
const {
  authRateLimiter,
  passwordResetRateLimiter,
} = require('../middleware/rateLimitMiddleware');

const router = express.Router();

const passwordRule = body('password')
  .isLength({ min: 8 })
  .withMessage('Password must be at least 8 characters long')
  .matches(/[A-Z]/)
  .withMessage('Password must contain at least one uppercase letter')
  .matches(/[a-z]/)
  .withMessage('Password must contain at least one lowercase letter')
  .matches(/[0-9]/)
  .withMessage('Password must contain at least one number');

router.post(
  '/register',
  authRateLimiter,
  [
    body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Full name is required (min 2 chars)'),
    body('studentId').trim().isLength({ min: 2, max: 40 }).withMessage('Student ID / Roll number is required'),
    body('email').isEmail().withMessage('Please enter a valid email address'),
    body('hostel').trim().isLength({ min: 2, max: 100 }).withMessage('Hostel name is required'),
    body('phone').optional().trim().isLength({ max: 20 }).withMessage('Phone number is too long'),
    body('roomNumber').optional().trim().isLength({ max: 40 }).withMessage('Room number is too long'),
    passwordRule,
  ],
  validateRequest,
  authController.register
);

router.post(
  '/login',
  authRateLimiter,
  [
    body('password').notEmpty().withMessage('Password is required'),
  ],
  validateRequest,
  authController.login
);

router.post(
  '/management/login',
  authRateLimiter,
  [
    body('email').isEmail().withMessage('Valid management email is required'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  validateRequest,
  authController.managementLogin
);

router.get('/me', protect, authController.getMe);

router.post(
  '/forgot-password',
  passwordResetRateLimiter,
  [body('email').isEmail().withMessage('Valid email address is required')],
  validateRequest,
  authController.forgotPassword
);

router.post(
  '/reset-password',
  passwordResetRateLimiter,
  [
    body('token').notEmpty().withMessage('Reset token is required'),
    passwordRule,
  ],
  validateRequest,
  authController.resetPassword
);

router.post('/logout', authController.logout);

module.exports = router;
