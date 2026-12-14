const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema(
  {
    managementUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    action: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    relatedRecordId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
    relatedModel: {
      type: String,
      enum: ['Meal', 'Complaint', 'Feedback', 'User', null],
      default: null,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

activityLogSchema.index({ createdAt: -1 });
activityLogSchema.index({ managementUserId: 1, createdAt: -1 });

module.exports = mongoose.model('ActivityLog', activityLogSchema);
