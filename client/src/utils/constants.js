export const MEAL_TYPES = ['Breakfast', 'Lunch', 'Evening Snacks', 'Dinner'];

export const COMPLAINT_CATEGORIES = [
  'Poor taste',
  'Food served cold',
  'Insufficient quantity',
  'Food not fresh',
  'Hygiene issue',
  'Foreign object in food',
  'Poor food quality',
  'Other',
];

export const COMPLAINT_STATUSES = [
  'Pending',
  'Under Review',
  'In Progress',
  'Resolved',
  'Rejected',
];

export const RATING_LABELS = {
  1: 'Very Poor',
  2: 'Poor',
  3: 'Average',
  4: 'Good',
  5: 'Excellent',
};

export const FEEDBACK_CATEGORIES = [
  { key: 'tasteRating', label: 'Taste' },
  { key: 'temperatureRating', label: 'Food Temperature' },
  { key: 'freshnessRating', label: 'Freshness' },
  { key: 'hygieneRating', label: 'Hygiene' },
  { key: 'quantityRating', label: 'Quantity' },
  { key: 'satisfactionRating', label: 'Overall Satisfaction' },
];

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
