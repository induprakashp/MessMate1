const Meal = require('../models/Meal');
const Feedback = require('../models/Feedback');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { saveImage } = require('../services/uploadService');
const { logManagementActivity } = require('../services/notificationService');
const { toUtcDayStart, toUtcDayEnd, getTodayUtcRange } = require('../utils/dateUtils');

async function attachRatingsToMeals(meals, studentId = null) {
  if (!meals.length) return [];

  const mealIds = meals.map((m) => m._id);

  const [ratingStats, studentFeedbacks] = await Promise.all([
    Feedback.aggregate([
      { $match: { mealId: { $in: mealIds } } },
      {
        $group: {
          _id: '$mealId',
          avgRating: { $avg: '$overallRating' },
          reviewCount: { $sum: 1 },
        },
      },
    ]),
    studentId
      ? Feedback.find({ studentId, mealId: { $in: mealIds } }).select('mealId overallRating').lean()
      : Promise.resolve([]),
  ]);

  const statsMap = new Map(
    ratingStats.map((s) => [
      String(s._id),
      { avgRating: Number(s.avgRating.toFixed(2)), reviewCount: s.reviewCount },
    ])
  );
  const myFeedbackMap = new Map(
    studentFeedbacks.map((f) => [String(f.mealId), f.overallRating])
  );

  return meals.map((meal) => {
    const obj = typeof meal.toObject === 'function' ? meal.toObject() : { ...meal };
    const stat = statsMap.get(String(obj._id)) || { avgRating: 0, reviewCount: 0 };
    return {
      ...obj,
      avgRating: stat.avgRating,
      reviewCount: stat.reviewCount,
      ...(studentId
        ? {
            hasSubmittedFeedback: myFeedbackMap.has(String(obj._id)),
            myRating: myFeedbackMap.get(String(obj._id)) || null,
          }
        : {}),
    };
  });
}

function parseFoodItems(raw) {
  if (Array.isArray(raw)) {
    return raw.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map((item) => String(item).trim()).filter(Boolean);
      }
    } catch (_) {
      // Fall back to comma/newline split
    }
    return raw
      .split(/[\n,]/)
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

const getMeals = asyncHandler(async (req, res) => {
  const { date, startDate, endDate, mealType, search, isAvailable, page = 1, limit = 50 } = req.query;

  const filter = {};
  if (date) {
    const start = toUtcDayStart(date);
    const end = toUtcDayEnd(date);
    if (start && end) filter.date = { $gte: start, $lte: end };
  } else if (startDate || endDate) {
    filter.date = {};
    if (startDate) filter.date.$gte = toUtcDayStart(startDate);
    if (endDate) filter.date.$lte = toUtcDayEnd(endDate);
  }

  if (mealType && mealType !== 'All') {
    filter.mealType = mealType;
  }

  if (isAvailable === 'true' || isAvailable === 'false') {
    filter.isAvailable = isAvailable === 'true';
  }

  if (search && search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: regex }, { foodItems: regex }, { description: regex }];
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));
  const skip = (pageNum - 1) * limitNum;

  const [meals, total] = await Promise.all([
    Meal.find(filter)
      .sort({ date: -1, mealType: 1, createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Meal.countDocuments(filter),
  ]);

  const studentId = req.user && req.user.role === 'student' ? req.user._id : null;
  const enriched = await attachRatingsToMeals(meals, studentId);

  res.status(200).json({
    success: true,
    data: {
      meals: enriched,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum) || 1,
      },
    },
  });
});

const getTodaysMeals = asyncHandler(async (req, res) => {
  const { start, end } = getTodayUtcRange();
  const mealOrder = { Breakfast: 1, Lunch: 2, 'Evening Snacks': 3, Dinner: 4 };

  const meals = await Meal.find({
    date: { $gte: start, $lte: end },
    isAvailable: true,
  }).lean();

  meals.sort((a, b) => (mealOrder[a.mealType] || 99) - (mealOrder[b.mealType] || 99));

  const studentId = req.user && req.user.role === 'student' ? req.user._id : null;
  const enriched = await attachRatingsToMeals(meals, studentId);

  res.status(200).json({
    success: true,
    data: {
      date: start.toISOString().slice(0, 10),
      meals: enriched,
    },
  });
});

const getMealById = asyncHandler(async (req, res, next) => {
  const meal = await Meal.findById(req.params.id).lean();
  if (!meal) {
    return next(new AppError('Meal not found.', 404));
  }

  const studentId = req.user && req.user.role === 'student' ? req.user._id : null;
  const [enriched] = await attachRatingsToMeals([meal], studentId);

  res.status(200).json({
    success: true,
    data: { meal: enriched },
  });
});

const createMeal = asyncHandler(async (req, res, next) => {
  const { name, mealType, date, servingTime, foodItems, description, isAvailable } = req.body;
  const parsedItems = parseFoodItems(foodItems);

  if (!parsedItems.length) {
    return next(new AppError('Please provide at least one food item.', 400));
  }

  const normalizedDate = toUtcDayStart(date);
  if (!normalizedDate) {
    return next(new AppError('Invalid meal date.', 400));
  }

  let imageUrl = '';
  if (req.file) {
    imageUrl = await saveImage(req.file, 'meals');
  }

  const meal = await Meal.create({
    name: name.trim(),
    mealType,
    date: normalizedDate,
    servingTime: servingTime.trim(),
    foodItems: parsedItems,
    description: description ? description.trim() : '',
    imageUrl,
    isAvailable: isAvailable === undefined ? true : isAvailable === true || isAvailable === 'true',
    createdBy: req.user._id,
  });

  await logManagementActivity({
    managementUserId: req.user._id,
    action: 'MEAL_CREATED',
    relatedRecordId: meal._id,
    relatedModel: 'Meal',
    description: `Added ${meal.mealType} menu "${meal.name}" for ${normalizedDate.toISOString().slice(0, 10)}`,
  });

  const [enriched] = await attachRatingsToMeals([meal]);

  res.status(201).json({
    success: true,
    message: 'Meal created successfully.',
    data: { meal: enriched },
  });
});

const updateMeal = asyncHandler(async (req, res, next) => {
  const meal = await Meal.findById(req.params.id);
  if (!meal) {
    return next(new AppError('Meal not found.', 404));
  }

  const { name, mealType, date, servingTime, foodItems, description, isAvailable, removeImage } = req.body;

  if (name !== undefined) meal.name = name.trim();
  if (mealType !== undefined) meal.mealType = mealType;
  if (date !== undefined) {
    const normalizedDate = toUtcDayStart(date);
    if (!normalizedDate) {
      return next(new AppError('Invalid meal date.', 400));
    }
    meal.date = normalizedDate;
  }
  if (servingTime !== undefined) meal.servingTime = servingTime.trim();
  if (foodItems !== undefined) {
    const parsedItems = parseFoodItems(foodItems);
    if (!parsedItems.length) {
      return next(new AppError('Please provide at least one food item.', 400));
    }
    meal.foodItems = parsedItems;
  }
  if (description !== undefined) meal.description = description.trim();
  if (isAvailable !== undefined) {
    meal.isAvailable = isAvailable === true || isAvailable === 'true';
  }

  if (req.file) {
    meal.imageUrl = await saveImage(req.file, 'meals');
  } else if (removeImage === 'true' || removeImage === true) {
    meal.imageUrl = '';
  }

  await meal.save();

  await logManagementActivity({
    managementUserId: req.user._id,
    action: 'MEAL_UPDATED',
    relatedRecordId: meal._id,
    relatedModel: 'Meal',
    description: `Updated ${meal.mealType} menu "${meal.name}"`,
  });

  const [enriched] = await attachRatingsToMeals([meal]);

  res.status(200).json({
    success: true,
    message: 'Meal updated successfully.',
    data: { meal: enriched },
  });
});

const deleteMeal = asyncHandler(async (req, res, next) => {
  const meal = await Meal.findById(req.params.id);
  if (!meal) {
    return next(new AppError('Meal not found.', 404));
  }

  await meal.deleteOne();

  await logManagementActivity({
    managementUserId: req.user._id,
    action: 'MEAL_DELETED',
    relatedRecordId: meal._id,
    relatedModel: 'Meal',
    description: `Deleted ${meal.mealType} menu "${meal.name}"`,
  });

  res.status(200).json({
    success: true,
    message: 'Meal deleted successfully.',
  });
});

module.exports = {
  getMeals,
  getTodaysMeals,
  getMealById,
  createMeal,
  updateMeal,
  deleteMeal,
};
