const express = require('express');
const { body } = require('express-validator');
const mealController = require('../controllers/mealController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const { uploadSingleImage } = require('../middleware/uploadMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');
const { MEAL_TYPES } = require('../models/Meal');

const router = express.Router();

router.use(protect);

router.get('/', mealController.getMeals);
router.get('/today', mealController.getTodaysMeals);
router.get('/:id', mealController.getMealById);

router.post(
  '/',
  authorizeRoles('management'),
  uploadSingleImage,
  [
    body('name').trim().isLength({ min: 2, max: 120 }).withMessage('Meal name is required'),
    body('mealType').isIn(MEAL_TYPES).withMessage('Invalid meal type'),
    body('date').notEmpty().withMessage('Meal date is required'),
    body('servingTime').trim().notEmpty().withMessage('Serving time is required'),
    body('foodItems').notEmpty().withMessage('At least one food item is required'),
  ],
  validateRequest,
  mealController.createMeal
);

router.put(
  '/:id',
  authorizeRoles('management'),
  uploadSingleImage,
  [
    body('name').optional().trim().isLength({ min: 2, max: 120 }).withMessage('Meal name must be 2-120 chars'),
    body('mealType').optional().isIn(MEAL_TYPES).withMessage('Invalid meal type'),
    body('servingTime').optional().trim().notEmpty().withMessage('Serving time cannot be empty'),
  ],
  validateRequest,
  mealController.updateMeal
);

router.delete('/:id', authorizeRoles('management'), mealController.deleteMeal);

module.exports = router;
