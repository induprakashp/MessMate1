const Meal = require('../models/Meal');
const Feedback = require('../models/Feedback');
const Complaint = require('../models/Complaint');
const Notification = require('../models/Notification');
const ActivityLog = require('../models/ActivityLog');
const asyncHandler = require('../utils/asyncHandler');
const { getTodayUtcRange, parseDateRangeQuery } = require('../utils/dateUtils');
const { getManagementAnalytics } = require('../services/analyticsService');
const {
  sanitizeFeedbackForManagement,
  sanitizeComplaintForManagement,
} = require('../utils/privacy');

const getStudentDashboard = asyncHandler(async (req, res) => {
  const studentId = req.user._id;
  const { start, end } = getTodayUtcRange();
  const mealOrder = { Breakfast: 1, Lunch: 2, 'Evening Snacks': 3, Dinner: 4 };

  const [
    totalFeedback,
    totalComplaints,
    pendingComplaints,
    underReviewComplaints,
    inProgressComplaints,
    resolvedComplaints,
    rejectedComplaints,
    avgRatingAgg,
    todayMealsRaw,
    recentFeedback,
    recentComplaints,
    unreadNotifications,
  ] = await Promise.all([
    Feedback.countDocuments({ studentId }),
    Complaint.countDocuments({ studentId }),
    Complaint.countDocuments({ studentId, status: 'Pending' }),
    Complaint.countDocuments({ studentId, status: 'Under Review' }),
    Complaint.countDocuments({ studentId, status: 'In Progress' }),
    Complaint.countDocuments({ studentId, status: 'Resolved' }),
    Complaint.countDocuments({ studentId, status: 'Rejected' }),
    Feedback.aggregate([
      { $match: { studentId } },
      {
        $group: {
          _id: null,
          avgOverall: { $avg: '$overallRating' },
        },
      },
    ]),
    Meal.find({ date: { $gte: start, $lte: end }, isAvailable: true }).lean(),
    Feedback.find({ studentId })
      .populate('mealId', 'name mealType date servingTime')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
    Complaint.find({ studentId }).sort({ createdAt: -1 }).limit(5).lean(),
    Notification.countDocuments({ recipientId: studentId, isRead: false }),
  ]);

  todayMealsRaw.sort((a, b) => (mealOrder[a.mealType] || 99) - (mealOrder[b.mealType] || 99));

  const todayMealIds = todayMealsRaw.map((m) => m._id);
  const [mealStats, myTodayFeedback] = await Promise.all([
    todayMealIds.length
      ? Feedback.aggregate([
          { $match: { mealId: { $in: todayMealIds } } },
          {
            $group: {
              _id: '$mealId',
              avgRating: { $avg: '$overallRating' },
              reviewCount: { $sum: 1 },
            },
          },
        ])
      : [],
    todayMealIds.length
      ? Feedback.find({ studentId, mealId: { $in: todayMealIds } })
          .select('mealId overallRating')
          .lean()
      : [],
  ]);

  const statsMap = new Map(
    mealStats.map((s) => [
      String(s._id),
      { avgRating: Number(s.avgRating.toFixed(2)), reviewCount: s.reviewCount },
    ])
  );
  const myTodayMap = new Map(myTodayFeedback.map((f) => [String(f.mealId), f.overallRating]));

  const todayMeals = todayMealsRaw.map((meal) => {
    const stat = statsMap.get(String(meal._id)) || { avgRating: 0, reviewCount: 0 };
    return {
      ...meal,
      avgRating: stat.avgRating,
      reviewCount: stat.reviewCount,
      hasSubmittedFeedback: myTodayMap.has(String(meal._id)),
      myRating: myTodayMap.get(String(meal._id)) || null,
    };
  });

  const avgRatingGiven =
    avgRatingAgg[0] && avgRatingAgg[0].avgOverall
      ? Number(avgRatingAgg[0].avgOverall.toFixed(2))
      : 0;

  res.status(200).json({
    success: true,
    data: {
      summary: {
        totalFeedback,
        totalComplaints,
        pendingComplaints,
        activeComplaints: pendingComplaints + underReviewComplaints + inProgressComplaints,
        resolvedComplaints,
        avgRatingGiven,
        unreadNotifications,
      },
      complaintStatusSummary: [
        { status: 'Pending', count: pendingComplaints },
        { status: 'Under Review', count: underReviewComplaints },
        { status: 'In Progress', count: inProgressComplaints },
        { status: 'Resolved', count: resolvedComplaints },
        { status: 'Rejected', count: rejectedComplaints },
      ],
      todayMeals,
      recentFeedback,
      recentComplaints,
    },
  });
});

const getManagementDashboard = asyncHandler(async (req, res) => {
  const { range, startDate, endDate } = req.query;
  const { start, end } = parseDateRangeQuery({ range, startDate, endDate });

  const dateFilter =
    start || end
      ? {
          createdAt: {
            ...(start ? { $gte: start } : {}),
            ...(end ? { $lte: end } : {}),
          },
        }
      : {};

  const [analytics, recentFeedbackDocs, recentComplaintDocs, recentActivity, unreadNotifications] =
    await Promise.all([
      getManagementAnalytics({ start, end }),
      Feedback.find(dateFilter)
        .populate('mealId', 'name mealType date')
        .populate('studentId', 'name studentId hostel')
        .sort({ createdAt: -1 })
        .limit(5),
      Complaint.find(dateFilter)
        .populate('mealId', 'name mealType date')
        .populate('studentId', 'name studentId hostel roomNumber')
        .sort({ createdAt: -1 })
        .limit(5),
      ActivityLog.find()
        .populate('managementUserId', 'name')
        .sort({ createdAt: -1 })
        .limit(8)
        .lean(),
      Notification.countDocuments({ recipientId: req.user._id, isRead: false }),
    ]);

  res.status(200).json({
    success: true,
    data: {
      ...analytics,
      unreadNotifications,
      recentFeedback: recentFeedbackDocs.map(sanitizeFeedbackForManagement),
      recentComplaints: recentComplaintDocs.map(sanitizeComplaintForManagement),
      recentActivity,
    },
  });
});

module.exports = {
  getStudentDashboard,
  getManagementDashboard,
};
