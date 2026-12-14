function toUtcDayStart(input = new Date()) {
  if (typeof input === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(input.trim())) {
    const [y, m, d] = input.trim().split('-').map(Number);
    return new Date(Date.UTC(y, m - 1, d, 0, 0, 0, 0));
  }
  const dt = new Date(input);
  if (Number.isNaN(dt.getTime())) return null;
  return new Date(Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate(), 0, 0, 0, 0));
}

function toUtcDayEnd(input = new Date()) {
  const start = toUtcDayStart(input);
  if (!start) return null;
  return new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate(), 23, 59, 59, 999));
}

function getTodayUtcRange() {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();
  const d = now.getDate();
  const start = new Date(Date.UTC(y, m, d, 0, 0, 0, 0));
  const end = new Date(Date.UTC(y, m, d, 23, 59, 59, 999));
  return { start, end };
}

function parseDateRangeQuery({ range, startDate, endDate }) {
  const now = new Date();
  let start = null;
  let end = toUtcDayEnd(now);

  if (startDate || endDate) {
    if (startDate) start = toUtcDayStart(startDate);
    if (endDate) end = toUtcDayEnd(endDate);
    return { start, end };
  }

  if (range === 'today') {
    return getTodayUtcRange();
  }
  if (range === '7d') {
    start = new Date(end.getTime() - 6 * 24 * 60 * 60 * 1000);
    start = toUtcDayStart(start);
    return { start, end };
  }
  if (range === '30d') {
    start = new Date(end.getTime() - 29 * 24 * 60 * 60 * 1000);
    start = toUtcDayStart(start);
    return { start, end };
  }
  if (range === '90d') {
    start = new Date(end.getTime() - 89 * 24 * 60 * 60 * 1000);
    start = toUtcDayStart(start);
    return { start, end };
  }

  return { start: null, end: null };
}

module.exports = {
  toUtcDayStart,
  toUtcDayEnd,
  getTodayUtcRange,
  parseDateRangeQuery,
};
