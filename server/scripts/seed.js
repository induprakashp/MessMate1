const bcrypt = require('bcryptjs');
const { connectDB, disconnectDB } = require('../config/db');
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

async function seedDatabase() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Refusing to seed demo data in production.');
  }

  await connectDB();

  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@messmate.edu').toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@1234';

  let manager = await User.findOne({ email: adminEmail });
  if (!manager) {
    manager = await User.create({
      name: process.env.ADMIN_NAME || 'Ramesh Nair (Mess Manager)',
      email: adminEmail,
      phone: '9876543210',
      passwordHash: await bcrypt.hash(adminPassword, 12),
      role: 'management',
    });
  }

  let student1 = await User.findOne({ email: 'ananya@student.edu' });
  if (!student1) {
    student1 = await User.create({
      name: 'Ananya Sharma',
      studentId: '22CS104',
      email: 'ananya@student.edu',
      phone: '9876501122',
      hostel: 'Emerald Hostel',
      roomNumber: 'B-204',
      passwordHash: await bcrypt.hash('Student@123', 12),
      role: 'student',
    });
  }

  let student2 = await User.findOne({ email: 'rohan@student.edu' });
  if (!student2) {
    student2 = await User.create({
      name: 'Rohan Verma',
      studentId: '22EC078',
      email: 'rohan@student.edu',
      phone: '9876503344',
      hostel: 'Sapphire Hostel',
      roomNumber: 'A-112',
      passwordHash: await bcrypt.hash('Student@123', 12),
      role: 'student',
    });
  }

  const existingMealsCount = await Meal.countDocuments();
  if (existingMealsCount === 0) {
    const today = daysAgoUtc(0);
    const yesterday = daysAgoUtc(1);
    const twoDaysAgo = daysAgoUtc(2);
    const threeDaysAgo = daysAgoUtc(3);

    const meals = await Meal.insertMany([
      {
        name: 'South Indian Classic Breakfast',
        mealType: 'Breakfast',
        date: today,
        servingTime: '07:30 AM - 09:30 AM',
        foodItems: ['Masala Dosa', 'Sambar', 'Coconut Chutney', 'Boiled Egg / Banana', 'Filter Coffee'],
        description: 'Freshly steamed idli/dosa served hot with lentil sambar and chutney.',
        isAvailable: true,
        createdBy: manager._id,
      },
      {
        name: 'North Indian Wholesome Thali',
        mealType: 'Lunch',
        date: today,
        servingTime: '12:30 PM - 02:30 PM',
        foodItems: ['Jeera Rice', 'Phulka Roti', 'Dal Tadka', 'Paneer Butter Masala', 'Cucumber Salad', 'Buttermilk'],
        description: 'Balanced afternoon meal with seasonal vegetables, dal, and curd.',
        isAvailable: true,
        createdBy: manager._id,
      },
      {
        name: 'Evening Chai & Samosa',
        mealType: 'Evening Snacks',
        date: today,
        servingTime: '04:45 PM - 05:45 PM',
        foodItems: ['Crispy Aloo Samosa', 'Mint Chutney', 'Masala Tea'],
        description: 'Light evening refreshment served in the dining hall.',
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
      {
        name: 'Poha & Sprouts Breakfast',
        mealType: 'Breakfast',
        date: yesterday,
        servingTime: '07:30 AM - 09:30 AM',
        foodItems: ['Kanda Poha', 'Steamed Sprouts', 'Bread Butter Jam', 'Tea / Milk'],
        description: 'High-protein morning breakfast.',
        isAvailable: true,
        createdBy: manager._id,
      },
      {
        name: 'Veg Pulao & Kadhi Lunch',
        mealType: 'Lunch',
        date: yesterday,
        servingTime: '12:30 PM - 02:30 PM',
        foodItems: ['Veg Pulao', 'Punjabi Kadhi', 'Roti', 'Aloo Bhujia', 'Papad'],
        description: 'Aromatic vegetable pulao paired with kadhi pakora.',
        isAvailable: true,
        createdBy: manager._id,
      },
      {
        name: 'Chole Bhature Special',
        mealType: 'Lunch',
        date: twoDaysAgo,
        servingTime: '12:30 PM - 02:30 PM',
        foodItems: ['Chole Masala', 'Bhature', 'Onion Salad', 'Pickle', 'Lassi'],
        description: 'Weekend special lunch menu.',
        isAvailable: true,
        createdBy: manager._id,
      },
      {
        name: 'Vegetable Khichdi Dinner',
        mealType: 'Dinner',
        date: threeDaysAgo,
        servingTime: '07:45 PM - 09:45 PM',
        foodItems: ['Moong Dal Khichdi', 'Curd', 'Roasted Papad', 'Mixed Pickle'],
        description: 'Comfort dinner served warm.',
        isAvailable: true,
        createdBy: manager._id,
      },
    ]);

    const [todayBreakfast, todayLunch, , , yestBreakfast, yestLunch, twoDaysLunch, threeDaysDinner] = meals;

    const feedbacks = await Feedback.insertMany([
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
        comment: 'Dosa was crisp and the sambar tasted fresh.',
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
        comment: 'Good paneer curry and clean dining tables.',
        isAnonymous: true,
      },
      {
        studentId: student1._id,
        mealId: yestBreakfast._id,
        mealType: yestBreakfast.mealType,
        mealDate: yestBreakfast.date,
        overallRating: 3,
        tasteRating: 3,
        temperatureRating: 2,
        freshnessRating: 4,
        hygieneRating: 4,
        quantityRating: 3,
        satisfactionRating: 3,
        comment: 'Poha was slightly cold by 9 AM.',
        isAnonymous: false,
        createdAt: yesterday,
      },
      {
        studentId: student2._id,
        mealId: yestLunch._id,
        mealType: yestLunch.mealType,
        mealDate: yestLunch.date,
        overallRating: 4,
        tasteRating: 4,
        temperatureRating: 4,
        freshnessRating: 4,
        hygieneRating: 4,
        quantityRating: 5,
        satisfactionRating: 4,
        comment: 'Portion size was generous and kadhi was well cooked.',
        isAnonymous: false,
        createdAt: yesterday,
      },
      {
        studentId: student1._id,
        mealId: twoDaysLunch._id,
        mealType: twoDaysLunch.mealType,
        mealDate: twoDaysLunch.date,
        overallRating: 5,
        tasteRating: 5,
        temperatureRating: 5,
        freshnessRating: 5,
        hygieneRating: 4,
        quantityRating: 5,
        satisfactionRating: 5,
        comment: 'Best special lunch this week!',
        isAnonymous: false,
        createdAt: twoDaysAgo,
      },
      {
        studentId: student2._id,
        mealId: threeDaysDinner._id,
        mealType: threeDaysDinner.mealType,
        mealDate: threeDaysDinner.date,
        overallRating: 2,
        tasteRating: 2,
        temperatureRating: 2,
        freshnessRating: 3,
        hygieneRating: 4,
        quantityRating: 3,
        satisfactionRating: 2,
        comment: 'Khichdi needed more seasoning and was lukewarm.',
        isAnonymous: true,
        createdAt: threeDaysAgo,
      },
    ]);

    const c1 = await Complaint.create({
      complaintNumber: 'MM-20261213-A101',
      studentId: student1._id,
      title: 'Breakfast poha served cold after 8:45 AM',
      category: 'Food served cold',
      mealId: yestBreakfast._id,
      mealType: 'Breakfast',
      mealDate: yesterday,
      description:
        'During the final 45 minutes of breakfast service, the chaffing dish burners were off and the poha became completely cold.',
      isAnonymous: false,
      status: 'In Progress',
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
          note: 'Verified morning kitchen log.',
          changedAt: yesterday,
        },
        {
          previousStatus: 'Under Review',
          newStatus: 'In Progress',
          changedBy: manager._id,
          changedByName: manager.name,
          note: 'Replacing faulty fuel warmers on counter 2.',
          changedAt: today,
        },
      ],
      responses: [
        {
          responderId: manager._id,
          responderName: manager.name,
          message:
            'Thank you for flagging this. We inspected the counter warmers and are replacing two burners before tomorrow morning.',
          createdAt: today,
        },
      ],
    });

    const c2 = await Complaint.create({
      complaintNumber: 'MM-20261212-B204',
      studentId: student2._id,
      title: 'Serving spoons not replaced frequently near salad counter',
      category: 'Hygiene issue',
      mealId: twoDaysLunch._id,
      mealType: 'Lunch',
      mealDate: twoDaysAgo,
      description:
        'The salad counter tongs were dropped and not swapped out promptly during peak lunch hours.',
      isAnonymous: true,
      status: 'Resolved',
      statusHistory: [
        {
          previousStatus: null,
          newStatus: 'Pending',
          changedBy: student2._id,
          changedByName: 'Anonymous Student',
          note: 'Complaint submitted by student',
          changedAt: twoDaysAgo,
        },
        {
          previousStatus: 'Pending',
          newStatus: 'Resolved',
          changedBy: manager._id,
          changedByName: manager.name,
          note: 'Extra sterilized serving utensils stationed at every counter.',
          changedAt: yesterday,
        },
      ],
      responses: [
        {
          responderId: manager._id,
          responderName: manager.name,
          message:
            'We have briefed the dining staff and placed spare sanitized tongs at the salad and dessert counters.',
          createdAt: yesterday,
        },
      ],
    });

    const c3 = await Complaint.create({
      complaintNumber: 'MM-20261214-C309',
      studentId: student1._id,
      title: 'Dal quantity running short near 2:10 PM',
      category: 'Insufficient quantity',
      mealId: todayLunch._id,
      mealType: 'Lunch',
      mealDate: today,
      description:
        'Students arriving in the last 20 minutes of lunch found only watery dal remaining without a fresh refill.',
      isAnonymous: false,
      status: 'Pending',
      statusHistory: [
        {
          previousStatus: null,
          newStatus: 'Pending',
          changedBy: student1._id,
          changedByName: student1.name,
          note: 'Complaint submitted by student',
          changedAt: today,
        },
      ],
    });

    await Notification.insertMany([
      {
        recipientId: student1._id,
        title: 'Complaint In Progress',
        message: `Your complaint ${c1.complaintNumber} is now In Progress. Management also posted a response.`,
        type: 'complaint_status',
        relatedComplaintId: c1._id,
        isRead: false,
      },
      {
        recipientId: student2._id,
        title: 'Complaint Resolved',
        message: `Your complaint ${c2.complaintNumber} has been marked Resolved.`,
        type: 'complaint_status',
        relatedComplaintId: c2._id,
        isRead: false,
      },
      {
        recipientId: manager._id,
        title: 'New Food Complaint Reported',
        message: `${c3.complaintNumber}: Insufficient quantity (Lunch) - "${c3.title}"`,
        type: 'complaint_submitted',
        relatedComplaintId: c3._id,
        isRead: false,
      },
      {
        recipientId: manager._id,
        title: 'New Meal Feedback Submitted',
        message: `An anonymous student rated ${todayLunch.name} 4/5.`,
        type: 'feedback_submitted',
        relatedFeedbackId: feedbacks[1]._id,
        isRead: true,
      },
    ]);

    await ActivityLog.insertMany([
      {
        managementUserId: manager._id,
        action: 'COMPLAINT_STATUS_UPDATED',
        relatedRecordId: c1._id,
        relatedModel: 'Complaint',
        description: `Updated complaint ${c1.complaintNumber} from Under Review to In Progress`,
      },
      {
        managementUserId: manager._id,
        action: 'COMPLAINT_STATUS_UPDATED',
        relatedRecordId: c2._id,
        relatedModel: 'Complaint',
        description: `Resolved complaint ${c2.complaintNumber}`,
      },
    ]);
  }

  console.log('Seed completed successfully.');
  console.log(`Management login: ${adminEmail} / ${adminPassword}`);
  console.log('Student login 1: ananya@student.edu (or 22CS104) / Student@123');
  console.log('Student login 2: rohan@student.edu (or 22EC078) / Student@123');
  await disconnectDB();
}

seedDatabase().catch(async (err) => {
  console.error('Seed failed:', err);
  await disconnectDB();
  process.exit(1);
});
