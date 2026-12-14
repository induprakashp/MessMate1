const Feedback = require('../models/Feedback');
const Meal = require('../models/Meal');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { saveImage } = require('../services/uploadService');
const { notifyManagementUsers } = require('../services/notificationService');
const { sanitizeFeedbackForManagement } = require('../utils/privacy');
const { toUtcDayStart, toUtcDayEnd, parseDateRangeQuery } = require('../utils/dateUtils');
const { getManagementAnalytics } = require('../services/analyticsService');

const createFeedback = asyncHandler(async (req, res, next) => {
  const {
    mealId,
    overallRating,
    tasteRating,
    temperatureRating,
    freshnessRating,
    hygieneRating,
    quantityRating,
    satisfactionRating,
    comment,
    isAnonymous,
  } = req.body;

  const meal = await Meal.findById(mealId);
  if (!meal) {
    return next(new AppError('Selected meal does not exist.', 404));
  }

  const duplicate = await Feedback.exists({
    studentId: req.user._id,
    mealId: meal._id,
  });
  if (duplicate) {
    return next(new AppError('You have already submitted feedback for this meal.', 409));
  }

  let imageUrl = '';
  if (req.file) {
    imageUrl = await saveImage(req.file, 'feedback');
  }

  const anonymousFlag = isAnonymous === true || isAnonymous === 'true';

  const feedback = await Feedback.create({
    studentId: req.user._id,
    mealId: meal._id,
    mealType: meal.mealType,
    mealDate: meal.date,
    overallRating: Number(overallRating),
    tasteRating: Number(tasteRating),
    temperatureRating: Number(temperatureRating),
    freshnessRating: Number(freshnessRating),
    hygieneRating: Number(hygieneRating),
    quantityRating: Number(quantityRating),
    satisfactionRating: Number(satisfactionRating),
    comment: comment ? comment.trim() : '',
    imageUrl,
    isAnonymous: anonymousFlag,
  });

  const submitterLabel = anonymousFlag ? 'An anonymous student' : req.user.name;
  await notifyManagementUsers({
    title: 'New Meal Feedback Submitted',
    message: `${submitterLabel} rated ${meal.name} (${meal.mealType}) ${feedback.overallRating}/5.`,
    type: 'feedback_submitted',
    relatedFeedbackId: feedback._id,
  });

  const populated = await Feedback.findById(feedback._id)
    .populate('mealId', 'name mealType date servingTime foodItems imageUrl')
    .lean();

  res.status(201).json({
    success: true,
    message: 'Thank you! Your meal feedback has been submitted.',
    data: { feedback: populated },
  });
});

const getMyFeedback = asyncHandler(async (req, res) => {
  const { search, mealType, rating, date, sort = 'newest', page = 1, limit = 10 } = req.query;

  const filter = { studentId: req.user._id };

  if (mealType && mealType !== 'All') {
    filter.mealType = mealType;
  }

  if (rating && rating !== 'All') {
    filter.overallRating = Number(rating);
  }

  if (date) {
    const start = toUtcDayStart(date);
    const end = toUtcDayEnd(date);
    if (start && end) filter.mealDate = { $gte: start, $lte: end };
  }

  if (search && search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const matchingMeals = await Meal.find({ name: regex }).select('_id').lean();
    const matchingMealIds = matchingMeals.map((m) => m._id);
    filter.$or = [{ comment: regex }, { mealId: { $in: matchingMealIds } }];
  }

  const sortOrder = sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 };
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
  const skip = (pageNum - 1) * limitNum;

  const [items, total] = await Promise.all([
    Feedback.find(filter)
      .populate('mealId', 'name mealType date servingTime foodItems imageUrl')
      .sort(sortOrder)
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Feedback.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: {
      feedback: items,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum) || 1,
      },
    },
  });
});

const getFeedbackById = asyncHandler(async (req, res, next) => {
  const feedback = await Feedback.findById(req.params.id)
    .populate('mealId', 'name mealType date servingTime foodItems imageUrl')
    .populate('studentId', 'name studentId hostel');

  if (!feedback) {
    return next(new AppError('Feedback record not found.', 404));
  }

  if (req.user.role === 'student') {
    if (String(feedback.studentId._id) !== String(req.user._id)) {
      return next(new AppError('You are not authorized to view this feedback.', 403));
    }
    return res.status(200).json({
      success: true,
      data: { feedback },
    });
  }

  return res.status(200).json({
    success: true,
    data: { feedback: sanitizeFeedbackForManagement(feedback) },
  });
});

const getManagementFeedback = asyncHandler(async (req, res) => {
  const {
    search,
    mealId,
    mealType,
    rating,
    date,
    startDate,
    endDate,
    sort = 'newest',
    page = 1,
    limit = 12,
  } = req.query;

  const filter = {};

  if (mealId) {
    filter.mealId = mealId;
  }

  if (mealType && mealType !== 'All') {
    filter.mealType = mealType;
  }

  if (rating && rating !== 'All') {
    filter.overallRating = Number(rating);
  }

  if (date) {
    const start = toUtcDayStart(date);
    const end = toUtcDayEnd(date);
    if (start && end) filter.mealDate = { $gte: start, $lte: end };
  } else if (startDate || endDate) {
    filter.mealDate = {};
    if (startDate) filter.mealDate.$gte = toUtcDayStart(startDate);
    if (endDate) filter.mealDate.$lte = toUtcDayEnd(endDate);
  }

  if (search && search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const matchingMeals = await Meal.find({ name: regex }).select('_id').lean();
    const matchingMealIds = matchingMeals.map((m) => m._id);
    filter.$or = [{ comment: regex }, { mealId: { $in: matchingMealIds } }];
  }

  const sortOrder = sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 };
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 12));
  const skip = (pageNum - 1) * limitNum;

  const [items, total] = await Promise.all([
    Feedback.find(filter)
      .populate('mealId', 'name mealType date servingTime')
      .populate('studentId', 'name studentId hostel')
      .sort(sortOrder)
      .skip(skip)
      .limit(limitNum),
    Feedback.countDocuments(filter),
  ]);

  const sanitized = items.map(sanitizeFeedbackForManagement);

  res.status(200).json({
    success: true,
    data: {
      feedback: sanitized,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum) || 1,
      },
    },
  });
});

const getFeedbackAnalytics = asyncHandler(async (req, res) => {
  const { range, startDate, endDate } = req.query;
  const { start, end } = parseDateRangeQuery({ range, startDate, endDate });
  const analytics = await getManagementAnalytics({ start, end });

  res.status(200).json({
    success: true,
    data: {
      summary: analytics.summary,
      charts: analytics.charts,
      highlights: analytics.highlights,
    },
  });
});

module.exports = {
  createFeedback,
  getMyFeedback,
  getFeedbackById,
  getManagementFeedback,
  getFeedbackAnalytics,
};
