process.env.NODE_ENV = 'development';
process.env.USE_IN_MEMORY_DB = 'true';

const bcrypt = require('bcryptjs');
const app = require('../app');
const config = require('../config/env');
const { connectDB } = require('../config/db');
const User = require('../models/User');
const Meal = require('../models/Meal');
const Feedback = require('../models/Feedback');
const Complaint = require('../models/Complaint');
const Notification = require('../models/Notification');
const ActivityLog = require('../models/ActivityLog');
const { toUtcDayStart } = require('../utils/dateUtils');

function daysAgoUtc(days) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - days);
  return toUtcDayStart(d);
}

async function seedIfEmpty() {
  const existingUsers = await User.countDocuments();
  if (existingUsers > 0) return;

  const manager = await User.create({
    name: 'Ramesh Nair (Mess Manager)',
    email: 'admin@messmate.edu',
    phone: '9876543210',
    passwordHash: await bcrypt.hash('Admin@1234', 12),
    role: 'management',
  });

  const student1 = await User.create({
    name: 'Ananya Sharma',
    studentId: '22CS104',
    email: 'ananya@student.edu',
    phone: '9876501122',
    hostel: 'Emerald Hostel',
    roomNumber: 'B-204',
    passwordHash: await bcrypt.hash('Student@123', 12),
    role: 'student',
  });

  const student2 = await User.create({
    name: 'Rohan Verma',
    studentId: '22EC078',
    email: 'rohan@student.edu',
    phone: '9876503344',
    hostel: 'Sapphire Hostel',
    roomNumber: 'A-112',
    passwordHash: await bcrypt.hash('Student@123', 12),
    role: 'student',
  });

  const today = daysAgoUtc(0);
  const yesterday = daysAgoUtc(1);

  const [todayBreakfast, todayLunch] = await Meal.insertMany([
    {
      name: 'South Indian Classic Breakfast',
      mealType: 'Breakfast',
      date: today,
      servingTime: '07:30 AM - 09:30 AM',
      foodItems: ['Masala Dosa', 'Sambar', 'Coconut Chutney', 'Filter Coffee'],
      description: 'Freshly steamed dosa served hot with lentil sambar and chutney.',
      isAvailable: true,
      createdBy: manager._id,
    },
    {
      name: 'North Indian Wholesome Thali',
      mealType: 'Lunch',
      date: today,
      servingTime: '12:30 PM - 02:30 PM',
      foodItems: ['Jeera Rice', 'Phulka Roti', 'Dal Tadka', 'Paneer Butter Masala', 'Buttermilk'],
      description: 'Balanced afternoon meal with seasonal vegetables, dal, and curd.',
      isAvailable: true,
      createdBy: manager._id,
    },
    {
      name: 'Evening Chai & Samosa',
      mealType: 'Evening Snacks',
      date: today,
      servingTime: '04:45 PM - 05:45 PM',
      foodItems: ['Aloo Samosa', 'Mint Chutney', 'Masala Tea'],
      description: 'Light evening refreshment.',
      isAvailable: true,
      createdBy: manager._id,
    },
    {
      name: 'Light Homestyle Dinner',
      mealType: 'Dinner',
      date: today,
      servingTime: '07:45 PM - 09:45 PM',
      foodItems: ['Chapati', 'Steamed Rice', 'Rajma Masala', 'Aloo Gobi', 'Gulab Jamun'],
      description: 'Warm dinner menu with dessert.',
      isAvailable: true,
      createdBy: manager._id,
    },
  ]);

  await Feedback.insertMany([
    {
      studentId: student1._id,
      mealId: todayBreakfast._id,
      mealType: todayBreakfast.mealType,
      mealDate: todayBreakfast.date,
      overallRating: 5,
      tasteRating: 5,
      temperatureRating: 4,
      freshnessRating: 5,
      hygieneRating: 5,
      quantityRating: 5,
      satisfactionRating: 5,
      comment: 'Dosa was crisp and fresh.',
      isAnonymous: false,
    },
    {
      studentId: student2._id,
      mealId: todayLunch._id,
      mealType: todayLunch.mealType,
      mealDate: todayLunch.date,
      overallRating: 4,
      tasteRating: 4,
      temperatureRating: 4,
      freshnessRating: 4,
      hygieneRating: 5,
      quantityRating: 4,
      satisfactionRating: 4,
      comment: 'Good paneer curry and clean dining hall.',
      isAnonymous: true,
    },
  ]);

  const complaint = await Complaint.create({
    complaintNumber: 'MM-20261214-D101',
    studentId: student1._id,
    title: 'Dal quantity running low near closing time',
    category: 'Insufficient quantity',
    mealId: todayLunch._id,
    mealType: 'Lunch',
    mealDate: yesterday,
    description: 'Students arriving at 2:10 PM found very little dal remaining on counter 2.',
    isAnonymous: false,
    status: 'Under Review',
    statusHistory: [
      {
        previousStatus: null,
        newStatus: 'Pending',
        changedBy: student1._id,
        changedByName: student1.name,
        note: 'Complaint submitted by student',
        changedAt: yesterday,
      },
      {
        previousStatus: 'Pending',
        newStatus: 'Under Review',
        changedBy: manager._id,
        changedByName: manager.name,
        note: 'Checking kitchen refill schedule.',
        changedAt: today,
      },
    ],
  });

  await Notification.create({
    recipientId: student1._id,
    title: 'Complaint Under Review',
    message: `Your complaint ${complaint.complaintNumber} is currently Under Review.`,
    type: 'complaint_status',
    relatedComplaintId: complaint._id,
  });

  await ActivityLog.create({
    managementUserId: manager._id,
    action: 'COMPLAINT_STATUS_UPDATED',
    relatedRecordId: complaint._id,
    relatedModel: 'Complaint',
    description: `Moved ${complaint.complaintNumber} to Under Review`,
  });
}

async function startDemo() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Demo server cannot be started in production mode.');
  }
  await connectDB();
  await seedIfEmpty();
  app.listen(config.port, () => {
    console.log(`[DEMO SERVER] MessMate API running on http://localhost:${config.port}`);
    console.log('[DEMO CREDENTIALS] Management: admin@messmate.edu / Admin@1234');
    console.log('[DEMO CREDENTIALS] Student:    ananya@student.edu (or 22CS104) / Student@123');
  });
}

startDemo().catch((err) => {
  console.error('[DEMO SERVER] Failed:', err);
  process.exit(1);
});
