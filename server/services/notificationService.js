const Notification = require('../models/Notification');
const User = require('../models/User');
const ActivityLog = require('../models/ActivityLog');

async function createNotification({
  recipientId,
  title,
  message,
  type = 'system',
  relatedComplaintId = null,
  relatedFeedbackId = null,
}) {
  if (!recipientId) return null;
  return Notification.create({
    recipientId,
    title,
    message,
    type,
    relatedComplaintId,
    relatedFeedbackId,
  });
}

async function notifyManagementUsers({
  title,
  message,
  type = 'system',
  relatedComplaintId = null,
  relatedFeedbackId = null,
}) {
  const managers = await User.find({ role: 'management', isActive: true }).select('_id').lean();
  if (!managers.length) return [];

  const docs = managers.map((mgr) => ({
    recipientId: mgr._id,
    title,
    message,
    type,
    relatedComplaintId,
    relatedFeedbackId,
  }));

  return Notification.insertMany(docs);
}

async function logManagementActivity({
  managementUserId,
  action,
  relatedRecordId = null,
  relatedModel = null,
  description,
}) {
  if (!managementUserId) return null;
  return ActivityLog.create({
    managementUserId,
    action,
    relatedRecordId,
    relatedModel,
    description,
  });
}

module.exports = {
  createNotification,
  notifyManagementUsers,
  logManagementActivity,
};
