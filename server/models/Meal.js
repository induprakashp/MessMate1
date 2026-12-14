const mongoose = require('mongoose');

const MEAL_TYPES = ['Breakfast', 'Lunch', 'Evening Snacks', 'Dinner'];

const mealSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Meal name is required'],
      trim: true,
      maxlength: [120, 'Meal name cannot exceed 120 characters'],
    },
    mealType: {
      type: String,
      required: [true, 'Meal type is required'],
      enum: {
        values: MEAL_TYPES,
        message: 'Meal type must be Breakfast, Lunch, Evening Snacks, or Dinner',
      },
    },
    date: {
      type: Date,
      required: [true, 'Meal date is required'],
    },
    servingTime: {
      type: String,
      required: [true, 'Serving time is required'],
      trim: true,
      maxlength: [60, 'Serving time cannot exceed 60 characters'],
    },
    foodItems: {
      type: [String],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one food item is required',
      },
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
      default: '',
    },
    imageUrl: {
      type: String,
      trim: true,
      default: '',
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

mealSchema.index({ date: -1, mealType: 1 });
mealSchema.index({ mealType: 1, isAvailable: 1 });

module.exports = mongoose.model('Meal', mealSchema);
module.exports.MEAL_TYPES = MEAL_TYPES;
