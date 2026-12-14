const mongoose = require('mongoose');
const { MEAL_TYPES } = require('./Meal');

const ratingField = (label) => ({
  type: Number,
  required: [true, `${label} rating is required`],
  min: [1, `${label} rating must be between 1 and 5`],
  max: [5, `${label} rating must be between 1 and 5`],
});

const feedbackSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    mealId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Meal',
      required: [true, 'Meal reference is required'],
    },
    mealType: {
      type: String,
      required: true,
      enum: MEAL_TYPES,
    },
    mealDate: {
      type: Date,
      required: true,
    },
    overallRating: ratingField('Overall'),
    tasteRating: ratingField('Taste'),
    temperatureRating: ratingField('Temperature'),
    freshnessRating: ratingField('Freshness'),
    hygieneRating: ratingField('Hygiene'),
    quantityRating: ratingField('Quantity'),
    satisfactionRating: ratingField('Satisfaction'),
    comment: {
      type: String,
      trim: true,
      maxlength: [1000, 'Comment cannot exceed 1000 characters'],
      default: '',
    },
    imageUrl: {
      type: String,
      trim: true,
      default: '',
    },
    isAnonymous: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate feedback from the same student for the same meal
feedbackSchema.index({ studentId: 1, mealId: 1 }, { unique: true });
feedbackSchema.index({ mealDate: -1, mealType: 1 });
feedbackSchema.index({ createdAt: -1 });
feedbackSchema.index({ overallRating: 1 });

module.exports = mongoose.model('Feedback', feedbackSchema);
