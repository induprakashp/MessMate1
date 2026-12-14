const express = require('express');
const { body } = require('express-validator');
const complaintController = require('../controllers/complaintController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const { uploadSingleImage } = require('../middleware/uploadMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');
const { MEAL_TYPES } = require('../models/Meal');
const { COMPLAINT_CATEGORIES, COMPLAINT_STATUSES } = require('../models/Complaint');

const router = express.Router();

router.use(protect);

router.post(
  '/',
  authorizeRoles('student'),
  uploadSingleImage,
  [
    body('title').trim().isLength({ min: 5, max: 150 }).withMessage('Complaint title must be 5 to 150 characters'),
    body('category').isIn(COMPLAINT_CATEGORIES).withMessage('Please select a valid complaint category'),
    body('mealType').isIn(MEAL_TYPES).withMessage('Please select a valid meal type'),
    body('mealDate').notEmpty().withMessage('Meal date is required'),
    body('description')
      .trim()
      .isLength({ min: 15, max: 2000 })
      .withMessage('Description must be at least 15 characters'),
  ],
  validateRequest,
  complaintController.createComplaint
);

router.get('/my', authorizeRoles('student'), complaintController.getMyComplaints);
router.get('/management', authorizeRoles('management'), complaintController.getManagementComplaints);
router.get('/:id', complaintController.getComplaintById);

router.patch(
  '/:id/status',
  authorizeRoles('management'),
  [
    body('status').isIn(COMPLAINT_STATUSES).withMessage('Invalid complaint status'),
    body('note').optional().trim().isLength({ max: 500 }).withMessage('Note cannot exceed 500 characters'),
  ],
  validateRequest,
  complaintController.updateComplaintStatus
);

router.post(
  '/:id/responses',
  authorizeRoles('management'),
  [
    body('message')
      .trim()
      .isLength({ min: 3, max: 1500 })
      .withMessage('Response message must be between 3 and 1500 characters'),
  ],
  validateRequest,
  complaintController.addComplaintResponse
);

module.exports = router;
