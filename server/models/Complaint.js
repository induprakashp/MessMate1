const mongoose = require('mongoose');
const { MEAL_TYPES } = require('./Meal');

const COMPLAINT_CATEGORIES = [
  'Poor taste',
  'Food served cold',
  'Insufficient quantity',
  'Food not fresh',
  'Hygiene issue',
  'Foreign object in food',
  'Poor food quality',
  'Other',
];

const COMPLAINT_STATUSES = [
  'Pending',
  'Under Review',
  'In Progress',
  'Resolved',
  'Rejected',
];

const statusHistorySchema = new mongoose.Schema(
  {
    previousStatus: {
      type: String,
      enum: [...COMPLAINT_STATUSES, null],
      default: null,
    },
    newStatus: {
      type: String,
      enum: COMPLAINT_STATUSES,
      required: true,
    },
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    changedByName: {
      type: String,
      required: true,
      trim: true,
    },
    note: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    changedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const responseSchema = new mongoose.Schema(
  {
    responderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    responderName: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      required: [true, 'Response message is required'],
      trim: true,
      minlength: [3, 'Response message must be at least 3 characters'],
      maxlength: [1500, 'Response message cannot exceed 1500 characters'],
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const complaintSchema = new mongoose.Schema(
  {
    complaintNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Complaint title is required'],
      trim: true,
      minlength: [5, 'Title must be at least 5 characters'],
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },
    category: {
      type: String,
      required: [true, 'Complaint category is required'],
      enum: {
        values: COMPLAINT_CATEGORIES,
        message: 'Invalid complaint category',
      },
    },
    mealId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Meal',
      default: null,
    },
    mealType: {
      type: String,
      required: [true, 'Meal type is required'],
      enum: MEAL_TYPES,
    },
    mealDate: {
      type: Date,
      required: [true, 'Meal date is required'],
    },
    description: {
      type: String,
      required: [true, 'Complaint description is required'],
      trim: true,
      minlength: [15, 'Description must be at least 15 characters'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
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
    status: {
      type: String,
      enum: COMPLAINT_STATUSES,
      default: 'Pending',
    },
    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },
    responses: {
      type: [responseSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

complaintSchema.index({ studentId: 1, createdAt: -1 });
complaintSchema.index({ status: 1, createdAt: -1 });
complaintSchema.index({ category: 1, createdAt: -1 });
complaintSchema.index({ mealType: 1, mealDate: -1 });
complaintSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Complaint', complaintSchema);
module.exports.COMPLAINT_CATEGORIES = COMPLAINT_CATEGORIES;
module.exports.COMPLAINT_STATUSES = COMPLAINT_STATUSES;
