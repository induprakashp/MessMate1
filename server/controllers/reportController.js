const Feedback = require('../models/Feedback');
const Complaint = require('../models/Complaint');
const asyncHandler = require('../utils/asyncHandler');
const { parseDateRangeQuery } = require('../utils/dateUtils');
const { getManagementAnalytics } = require('../services/analyticsService');
const {
  sanitizeFeedbackForManagement,
  sanitizeComplaintForManagement,
} = require('../utils/privacy');

function escapeCsvCell(value) {
  if (value === null || value === undefined) return '""';
  const str = String(value).replace(/\r?\n/g, ' ');
  return `"${str.replace(/"/g, '""')}"`;
}

function buildCsv(headers, rows) {
  const headerLine = headers.map(escapeCsvCell).join(',');
  const dataLines = rows.map((row) => row.map(escapeCsvCell).join(','));
  return [headerLine, ...dataLines].join('\n');
}

const getFeedbackReport = asyncHandler(async (req, res) => {
  const { range, startDate, endDate, mealType, format } = req.query;
  const { start, end } = parseDateRangeQuery({ range, startDate, endDate });

  const filter = {};
  if (start || end) {
    filter.createdAt = {};
    if (start) filter.createdAt.$gte = start;
    if (end) filter.createdAt.$lte = end;
  }
  if (mealType && mealType !== 'All') {
    filter.mealType = mealType;
  }

  const docs = await Feedback.find(filter)
    .populate('mealId', 'name mealType date')
    .populate('studentId', 'name studentId hostel')
    .sort({ createdAt: -1 });

  const records = docs.map(sanitizeFeedbackForManagement);

  if (format === 'csv') {
    const headers = [
      'Feedback ID',
      'Meal Name',
      'Meal Type',
      'Meal Date',
      'Overall Rating',
      'Taste',
      'Temperature',
      'Freshness',
      'Hygiene',
      'Quantity',
      'Satisfaction',
      'Anonymous',
      'Submitted By',
      'Comment',
      'Submitted At',
    ];

    const rows = records.map((r) => [
      r._id,
      r.mealId ? r.mealId.name : 'N/A',
      r.mealType,
      r.mealDate ? new Date(r.mealDate).toISOString().slice(0, 10) : '',
      r.overallRating,
      r.tasteRating,
      r.temperatureRating,
      r.freshnessRating,
      r.hygieneRating,
      r.quantityRating,
      r.satisfactionRating,
      r.isAnonymous ? 'Yes' : 'No',
      r.isAnonymous ? 'Anonymous Student' : r.submittedBy?.name || 'Student',
      r.comment || '',
      new Date(r.createdAt).toISOString(),
    ]);

    const csv = buildCsv(headers, rows);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="messmate-feedback-report.csv"');
    return res.status(200).send(csv);
  }

  return res.status(200).json({
    success: true,
    data: {
      count: records.length,
      records,
    },
  });
});

const getComplaintsReport = asyncHandler(async (req, res) => {
  const { range, startDate, endDate, status, category, format } = req.query;
  const { start, end } = parseDateRangeQuery({ range, startDate, endDate });

  const filter = {};
  if (start || end) {
    filter.createdAt = {};
    if (start) filter.createdAt.$gte = start;
    if (end) filter.createdAt.$lte = end;
  }
  if (status && status !== 'All') {
    filter.status = status;
  }
  if (category && category !== 'All') {
    filter.category = category;
  }

  const docs = await Complaint.find(filter)
    .populate('mealId', 'name mealType date')
    .populate('studentId', 'name studentId hostel roomNumber')
    .sort({ createdAt: -1 });

  const records = docs.map(sanitizeComplaintForManagement);

  if (format === 'csv') {
    const headers = [
      'Complaint Number',
      'Title',
      'Category',
      'Meal Type',
      'Meal Date',
      'Status',
      'Anonymous',
      'Submitted By',
      'Responses Count',
      'Description',
      'Submitted At',
      'Last Updated',
    ];

    const rows = records.map((c) => [
      c.complaintNumber,
      c.title,
      c.category,
      c.mealType,
      c.mealDate ? new Date(c.mealDate).toISOString().slice(0, 10) : '',
      c.status,
      c.isAnonymous ? 'Yes' : 'No',
      c.isAnonymous ? 'Anonymous Student' : c.submittedBy?.name || 'Student',
      Array.isArray(c.responses) ? c.responses.length : 0,
      c.description,
      new Date(c.createdAt).toISOString(),
      new Date(c.updatedAt).toISOString(),
    ]);

    const csv = buildCsv(headers, rows);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="messmate-complaints-report.csv"');
    return res.status(200).send(csv);
  }

  return res.status(200).json({
    success: true,
    data: {
      count: records.length,
      records,
    },
  });
});

const getRatingsReport = asyncHandler(async (req, res) => {
  const { range, startDate, endDate } = req.query;
  const { start, end } = parseDateRangeQuery({ range, startDate, endDate });
  const analytics = await getManagementAnalytics({ start, end });

  res.status(200).json({
    success: true,
    data: analytics,
  });
});

module.exports = {
  getFeedbackReport,
  getComplaintsReport,
  getRatingsReport,
};
