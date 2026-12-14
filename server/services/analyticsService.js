const Feedback = require('../models/Feedback');
const Complaint = require('../models/Complaint');
const User = require('../models/User');
const { MEAL_TYPES } = require('../models/Meal');
const { COMPLAINT_STATUSES } = require('../models/Complaint');

function round2(num) {
  return Number((num || 0).toFixed(2));
}

function buildDateMatch(field, start, end) {
  if (!start && !end) return {};
  const range = {};
  if (start) range.$gte = start;
  if (end) range.$lte = end;
  return { [field]: range };
}

async function getManagementAnalytics({ start = null, end = null } = {}) {
  const feedbackDateMatch = buildDateMatch('createdAt', start, end);
  const complaintDateMatch = buildDateMatch('createdAt', start, end);

  const [
    totalStudents,
    feedbackSummaryAgg,
    mealRatingsAgg,
    dailyFeedbackTrendAgg,
    monthlyQualityTrendAgg,
    lowestRatedMealsAgg,
    complaintStatusAgg,
    complaintCategoryAgg,
    totalComplaintsCount,
  ] = await Promise.all([
    User.countDocuments({ role: 'student', isActive: true }),
    Feedback.aggregate([
      { $match: feedbackDateMatch },
      {
        $group: {
          _id: null,
          totalFeedback: { $sum: 1 },
          avgOverall: { $avg: '$overallRating' },
          avgTaste: { $avg: '$tasteRating' },
          avgTemperature: { $avg: '$temperatureRating' },
          avgFreshness: { $avg: '$freshnessRating' },
          avgHygiene: { $avg: '$hygieneRating' },
          avgQuantity: { $avg: '$quantityRating' },
          avgSatisfaction: { $avg: '$satisfactionRating' },
        },
      },
    ]),
    Feedback.aggregate([
      { $match: feedbackDateMatch },
      {
        $group: {
          _id: '$mealType',
          avgRating: { $avg: '$overallRating' },
          count: { $sum: 1 },
        },
      },
    ]),
    Feedback.aggregate([
      { $match: feedbackDateMatch },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          submissions: { $sum: 1 },
          avgRating: { $avg: '$overallRating' },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 31 },
    ]),
    Feedback.aggregate([
      { $match: feedbackDateMatch },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          avgRating: { $avg: '$overallRating' },
          avgHygiene: { $avg: '$hygieneRating' },
          avgTaste: { $avg: '$tasteRating' },
          submissions: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 12 },
    ]),
    Feedback.aggregate([
      { $match: feedbackDateMatch },
      {
        $group: {
          _id: '$mealId',
          avgRating: { $avg: '$overallRating' },
          reviewCount: { $sum: 1 },
        },
      },
      { $sort: { avgRating: 1, reviewCount: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'meals',
          localField: '_id',
          foreignField: '_id',
          as: 'meal',
        },
      },
      { $unwind: { path: '$meal', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          mealId: '$_id',
          name: { $ifNull: ['$meal.name', 'Unknown Meal'] },
          mealType: { $ifNull: ['$meal.mealType', 'N/A'] },
          date: '$meal.date',
          avgRating: { $round: ['$avgRating', 2] },
          reviewCount: 1,
        },
      },
    ]),
    Complaint.aggregate([
      { $match: complaintDateMatch },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]),
    Complaint.aggregate([
      { $match: complaintDateMatch },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
    ]),
    Complaint.countDocuments(complaintDateMatch),
  ]);

  const fbSummary = feedbackSummaryAgg[0] || {};
  const mealRatingsMap = new Map(mealRatingsAgg.map((m) => [m._id, m]));
  const ratingsByMealType = MEAL_TYPES.map((type) => {
    const entry = mealRatingsMap.get(type);
    return {
      mealType: type,
      avgRating: entry ? round2(entry.avgRating) : 0,
      count: entry ? entry.count : 0,
    };
  });

  const statusMap = new Map(complaintStatusAgg.map((s) => [s._id, s.count]));
  const complaintStatusDistribution = COMPLAINT_STATUSES.map((status) => ({
    status,
    count: statusMap.get(status) || 0,
  }));

  const pendingComplaints = statusMap.get('Pending') || 0;
  const underReviewComplaints = statusMap.get('Under Review') || 0;
  const inProgressComplaints = statusMap.get('In Progress') || 0;
  const resolvedComplaints = statusMap.get('Resolved') || 0;
  const rejectedComplaints = statusMap.get('Rejected') || 0;
  const resolutionPercentage =
    totalComplaintsCount > 0 ? round2((resolvedComplaints / totalComplaintsCount) * 100) : 0;

  return {
    summary: {
      totalStudents,
      totalFeedback: fbSummary.totalFeedback || 0,
      totalComplaints: totalComplaintsCount,
      pendingComplaints,
      underReviewComplaints,
      inProgressComplaints,
      resolvedComplaints,
      rejectedComplaints,
      resolutionPercentage,
      overallRating: round2(fbSummary.avgOverall),
      categoryAverages: {
        taste: round2(fbSummary.avgTaste),
        temperature: round2(fbSummary.avgTemperature),
        freshness: round2(fbSummary.avgFreshness),
        hygiene: round2(fbSummary.avgHygiene),
        quantity: round2(fbSummary.avgQuantity),
        satisfaction: round2(fbSummary.avgSatisfaction),
      },
    },
    charts: {
      dailyFeedbackTrend: dailyFeedbackTrendAgg.map((d) => ({
        date: d._id,
        submissions: d.submissions,
        avgRating: round2(d.avgRating),
      })),
      ratingsByMealType,
      complaintCategoryDistribution: complaintCategoryAgg.map((c) => ({
        category: c._id,
        count: c.count,
      })),
      complaintStatusDistribution,
      monthlyQualityTrend: monthlyQualityTrendAgg.map((m) => ({
        month: m._id,
        avgRating: round2(m.avgRating),
        avgHygiene: round2(m.avgHygiene),
        avgTaste: round2(m.avgTaste),
        submissions: m.submissions,
      })),
    },
    highlights: {
      mostReportedIssues: complaintCategoryAgg.slice(0, 5).map((c) => ({
        category: c._id,
        count: c.count,
      })),
      lowestRatedMeals: lowestRatedMealsAgg,
    },
  };
}

module.exports = {
  getManagementAnalytics,
};
