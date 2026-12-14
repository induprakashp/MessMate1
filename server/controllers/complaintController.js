const Complaint = require('../models/Complaint');
const { COMPLAINT_STATUSES } = require('../models/Complaint');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const generateComplaintNumber = require('../utils/generateComplaintNumber');
const { saveImage } = require('../services/uploadService');
const {
  createNotification,
  notifyManagementUsers,
  logManagementActivity,
} = require('../services/notificationService');
const { sanitizeComplaintForManagement } = require('../utils/privacy');
const { toUtcDayStart, toUtcDayEnd } = require('../utils/dateUtils');

const createComplaint = asyncHandler(async (req, res, next) => {
  const { title, category, mealType, mealDate, mealId, description, isAnonymous } = req.body;

  const normalizedMealDate = toUtcDayStart(mealDate);
  if (!normalizedMealDate) {
    return next(new AppError('Invalid meal date.', 400));
  }

  if (normalizedMealDate.getTime() > Date.now() + 24 * 60 * 60 * 1000) {
    return next(new AppError('Meal date cannot be in the future.', 400));
  }

  let imageUrl = '';
  if (req.file) {
    imageUrl = await saveImage(req.file, 'complaints');
  }

  const complaintNumber = await generateComplaintNumber(Complaint);
  const anonymousFlag = isAnonymous === true || isAnonymous === 'true';

  const complaint = await Complaint.create({
    complaintNumber,
    studentId: req.user._id,
    title: title.trim(),
    category,
    mealId: mealId || null,
    mealType,
    mealDate: normalizedMealDate,
    description: description.trim(),
    imageUrl,
    isAnonymous: anonymousFlag,
    status: 'Pending',
    statusHistory: [
      {
        previousStatus: null,
        newStatus: 'Pending',
        changedBy: req.user._id,
        changedByName: anonymousFlag ? 'Anonymous Student' : req.user.name,
        note: 'Complaint submitted by student',
        changedAt: new Date(),
      },
    ],
  });

  await Promise.all([
    createNotification({
      recipientId: req.user._id,
      title: 'Complaint Received',
      message: `Your complaint ${complaint.complaintNumber} ("${complaint.title}") has been received and is Pending review.`,
      type: 'complaint_submitted',
      relatedComplaintId: complaint._id,
    }),
    notifyManagementUsers({
      title: 'New Food Complaint Reported',
      message: `${complaint.complaintNumber}: ${complaint.category} (${complaint.mealType}) - "${complaint.title}"`,
      type: 'complaint_submitted',
      relatedComplaintId: complaint._id,
    }),
  ]);

  res.status(201).json({
    success: true,
    message: `Complaint submitted successfully. Reference: ${complaint.complaintNumber}`,
    data: { complaint },
  });
});

const getMyComplaints = asyncHandler(async (req, res) => {
  const {
    search,
    status,
    category,
    mealType,
    date,
    sort = 'newest',
    page = 1,
    limit = 10,
  } = req.query;

  const filter = { studentId: req.user._id };

  if (status && status !== 'All') {
    filter.status = status;
  }

  if (category && category !== 'All') {
    filter.category = category;
  }

  if (mealType && mealType !== 'All') {
    filter.mealType = mealType;
  }

  if (date) {
    const start = toUtcDayStart(date);
    const end = toUtcDayEnd(date);
    if (start && end) filter.createdAt = { $gte: start, $lte: end };
  }

  if (search && search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ complaintNumber: regex }, { title: regex }];
  }

  const sortOrder = sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 };
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
  const skip = (pageNum - 1) * limitNum;

  const [complaints, total] = await Promise.all([
    Complaint.find(filter)
      .populate('mealId', 'name mealType date servingTime')
      .sort(sortOrder)
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Complaint.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: {
      complaints,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum) || 1,
      },
    },
  });
});

const getComplaintById = asyncHandler(async (req, res, next) => {
  const complaint = await Complaint.findById(req.params.id)
    .populate('mealId', 'name mealType date servingTime')
    .populate('studentId', 'name studentId hostel roomNumber');

  if (!complaint) {
    return next(new AppError('Complaint not found.', 404));
  }

  if (req.user.role === 'student') {
    if (String(complaint.studentId._id) !== String(req.user._id)) {
      return next(new AppError('You are not authorized to view this complaint.', 403));
    }
    return res.status(200).json({
      success: true,
      data: { complaint },
    });
  }

  return res.status(200).json({
    success: true,
    data: { complaint: sanitizeComplaintForManagement(complaint) },
  });
});

const getManagementComplaints = asyncHandler(async (req, res) => {
  const {
    search,
    status,
    category,
    mealType,
    date,
    startDate,
    endDate,
    sort = 'newest',
    page = 1,
    limit = 12,
  } = req.query;

  const filter = {};

  if (status && status !== 'All') {
    filter.status = status;
  }

  if (category && category !== 'All') {
    filter.category = category;
  }

  if (mealType && mealType !== 'All') {
    filter.mealType = mealType;
  }

  if (date) {
    const start = toUtcDayStart(date);
    const end = toUtcDayEnd(date);
    if (start && end) filter.createdAt = { $gte: start, $lte: end };
  } else if (startDate || endDate) {
    filter.createdAt = {};
    if (startDate) filter.createdAt.$gte = toUtcDayStart(startDate);
    if (endDate) filter.createdAt.$lte = toUtcDayEnd(endDate);
  }

  if (search && search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ complaintNumber: regex }, { title: regex }, { category: regex }];
  }

  const sortOrder = sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 };
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 12));
  const skip = (pageNum - 1) * limitNum;

  const [complaints, total] = await Promise.all([
    Complaint.find(filter)
      .populate('mealId', 'name mealType date servingTime')
      .populate('studentId', 'name studentId hostel roomNumber')
      .sort(sortOrder)
      .skip(skip)
      .limit(limitNum),
    Complaint.countDocuments(filter),
  ]);

  const sanitized = complaints.map(sanitizeComplaintForManagement);

  res.status(200).json({
    success: true,
    data: {
      complaints: sanitized,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum) || 1,
      },
    },
  });
});

const updateComplaintStatus = asyncHandler(async (req, res, next) => {
  const { status, note } = req.body;

  if (!COMPLAINT_STATUSES.includes(status)) {
    return next(new AppError('Invalid complaint status.', 400));
  }

  const complaint = await Complaint.findById(req.params.id).populate(
    'studentId',
    'name studentId hostel roomNumber'
  );
  if (!complaint) {
    return next(new AppError('Complaint not found.', 404));
  }

  const previousStatus = complaint.status;
  if (previousStatus === status) {
    return next(new AppError(`Complaint is already marked as ${status}.`, 400));
  }

  complaint.status = status;
  complaint.statusHistory.push({
    previousStatus,
    newStatus: status,
    changedBy: req.user._id,
    changedByName: req.user.name,
    note: note ? note.trim() : '',
    changedAt: new Date(),
  });

  await complaint.save();

  await Promise.all([
    createNotification({
      recipientId: complaint.studentId._id,
      title: `Complaint ${status}`,
      message: `Your complaint ${complaint.complaintNumber} status changed from ${previousStatus} to ${status}.${note ? ` Note: ${note.trim()}` : ''}`,
      type: 'complaint_status',
      relatedComplaintId: complaint._id,
    }),
    logManagementActivity({
      managementUserId: req.user._id,
      action: 'COMPLAINT_STATUS_UPDATED',
      relatedRecordId: complaint._id,
      relatedModel: 'Complaint',
      description: `Updated complaint ${complaint.complaintNumber} from ${previousStatus} to ${status}`,
    }),
  ]);

  res.status(200).json({
    success: true,
    message: `Complaint status updated to ${status}.`,
    data: { complaint: sanitizeComplaintForManagement(complaint) },
  });
});

const addComplaintResponse = asyncHandler(async (req, res, next) => {
  const { message } = req.body;

  const complaint = await Complaint.findById(req.params.id).populate(
    'studentId',
    'name studentId hostel roomNumber'
  );
  if (!complaint) {
    return next(new AppError('Complaint not found.', 404));
  }

  complaint.responses.push({
    responderId: req.user._id,
    responderName: req.user.name,
    message: message.trim(),
    createdAt: new Date(),
  });

  await complaint.save();

  await Promise.all([
    createNotification({
      recipientId: complaint.studentId._id,
      title: 'New Management Response',
      message: `Hostel management responded to your complaint ${complaint.complaintNumber}: "${message.trim().slice(0, 120)}${message.trim().length > 120 ? '...' : ''}"`,
      type: 'complaint_response',
      relatedComplaintId: complaint._id,
    }),
    logManagementActivity({
      managementUserId: req.user._id,
      action: 'COMPLAINT_RESPONSE_ADDED',
      relatedRecordId: complaint._id,
      relatedModel: 'Complaint',
      description: `Responded to complaint ${complaint.complaintNumber}`,
    }),
  ]);

  res.status(201).json({
    success: true,
    message: 'Response sent to student.',
    data: { complaint: sanitizeComplaintForManagement(complaint) },
  });
});

module.exports = {
  createComplaint,
  getMyComplaints,
  getComplaintById,
  getManagementComplaints,
  updateComplaintStatus,
  addComplaintResponse,
};
