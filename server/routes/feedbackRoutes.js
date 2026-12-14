const express = require('express');
const { body } = require('express-validator');
const feedbackController = require('../controllers/feedbackController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const { uploadSingleImage } = require('../middleware/uploadMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect);

const starRule = (field, label) =>
  body(field)
    .isInt({ min: 1, max: 5 })
    .withMessage(`${label} rating must be between 1 and 5`);

router.post(
  '/',
  authorizeRoles('student'),
  uploadSingleImage,
  [
    body('mealId').isMongoId().withMessage('Valid meal selection is required'),
    starRule('overallRating', 'Overall'),
    starRule('tasteRating', 'Taste'),
    starRule('temperatureRating', 'Temperature'),
    starRule('freshnessRating', 'Freshness'),
    starRule('hygieneRating', 'Hygiene'),
    starRule('quantityRating', 'Quantity'),
    starRule('satisfactionRating', 'Satisfaction'),
    body('comment').optional().trim().isLength({ max: 1000 }).withMessage('Comment cannot exceed 1000 characters'),
  ],
  validateRequest,
  feedbackController.createFeedback
);

router.get('/my', authorizeRoles('student'), feedbackController.getMyFeedback);
router.get('/management', authorizeRoles('management'), feedbackController.getManagementFeedback);
router.get('/analytics', authorizeRoles('management'), feedbackController.getFeedbackAnalytics);
router.get('/:id', feedbackController.getFeedbackById);

module.exports = router;
