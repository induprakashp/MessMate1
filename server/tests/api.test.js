process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_secret_key_messmate_1234567890';

const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { MongoMemoryServer } = require('mongodb-memory-server');

const app = require('../app');
const User = require('../models/User');

let mongod;
let studentToken;
let student2Token;
let managerToken;
let createdMealId;
let createdFeedbackId;
let createdComplaintId;

describe('MessMate Backend API & Security Tests', () => {
  before(async () => {
    mongod = await MongoMemoryServer.create();
    await mongoose.connect(mongod.getUri());

    await User.create({
      name: 'Hostel Manager',
      email: 'manager@messmate.edu',
      passwordHash: await bcrypt.hash('Manager@123', 10),
      role: 'management',
    });
  });

  after(async () => {
    await mongoose.disconnect();
    if (mongod) await mongod.stop();
  });

  it('registers a student and ignores any injected role field', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Alice Student',
        studentId: '22CS001',
        email: 'alice@student.edu',
        hostel: 'Emerald Hostel',
        roomNumber: 'B-101',
        password: 'Password1',
        role: 'management',
      });

    assert.equal(res.status, 201);
    assert.equal(res.body.data.user.role, 'student');
    studentToken = res.body.data.token;
  });

  it('prevents duplicate student registration by email or studentId', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Alice Clone',
        studentId: '22CS001',
        email: 'alice2@student.edu',
        hostel: 'Emerald Hostel',
        password: 'Password1',
      });
    assert.equal(res.status, 409);

    const res2 = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Bob Student',
        studentId: '22CS002',
        email: 'bob@student.edu',
        hostel: 'Sapphire Hostel',
        password: 'Password1',
      });
    assert.equal(res2.status, 201);
    student2Token = res2.body.data.token;
  });

  it('blocks students from management login and management routes', async () => {
    const loginRes = await request(app)
      .post('/api/auth/management/login')
      .send({ email: 'alice@student.edu', password: 'Password1' });
    assert.equal(loginRes.status, 403);

    const dashRes = await request(app)
      .get('/api/dashboard/management')
      .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(dashRes.status, 403);
  });

  it('authenticates management user and allows creating a meal', async () => {
    const loginRes = await request(app)
      .post('/api/auth/management/login')
      .send({ email: 'manager@messmate.edu', password: 'Manager@123' });
    assert.equal(loginRes.status, 200);
    assert.equal(loginRes.body.data.user.role, 'management');
    managerToken = loginRes.body.data.token;

    const today = new Date().toISOString().slice(0, 10);
    const mealRes = await request(app)
      .post('/api/meals')
      .set('Authorization', `Bearer ${managerToken}`)
      .send({
        name: 'Idli Sambar Breakfast',
        mealType: 'Breakfast',
        date: today,
        servingTime: '07:30 AM - 09:30 AM',
        foodItems: ['Idli', 'Vada', 'Sambar', 'Chutney'],
        description: 'Fresh steamed breakfast',
      });

    assert.equal(mealRes.status, 201);
    createdMealId = mealRes.body.data.meal._id;
  });

  it('prevents students from creating meals', async () => {
    const res = await request(app)
      .post('/api/meals')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        name: 'Unauthorized Meal',
        mealType: 'Lunch',
        date: new Date().toISOString().slice(0, 10),
        servingTime: '12:30 PM',
        foodItems: ['Rice'],
      });
    assert.equal(res.status, 403);
  });

  it('allows student to submit anonymous feedback once per meal and hides identity from management', async () => {
    const fbRes = await request(app)
      .post('/api/feedback')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        mealId: createdMealId,
        overallRating: 4,
        tasteRating: 4,
        temperatureRating: 3,
        freshnessRating: 5,
        hygieneRating: 5,
        quantityRating: 4,
        satisfactionRating: 4,
        comment: 'Tasty sambar, slightly warm idli.',
        isAnonymous: true,
      });

    assert.equal(fbRes.status, 201);
    createdFeedbackId = fbRes.body.data.feedback._id;

    // Duplicate feedback must fail with 409
    const dupRes = await request(app)
      .post('/api/feedback')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        mealId: createdMealId,
        overallRating: 5,
        tasteRating: 5,
        temperatureRating: 5,
        freshnessRating: 5,
        hygieneRating: 5,
        quantityRating: 5,
        satisfactionRating: 5,
      });
    assert.equal(dupRes.status, 409);

    // Management view must hide student identity
    const mgrFbRes = await request(app)
      .get('/api/feedback/management')
      .set('Authorization', `Bearer ${managerToken}`);
    assert.equal(mgrFbRes.status, 200);
    const fbItem = mgrFbRes.body.data.feedback[0];
    assert.equal(fbItem.studentId, undefined);
    assert.equal(fbItem.submittedBy.name, 'Anonymous Student');

    // Another student cannot view first student's feedback
    const otherStudentRes = await request(app)
      .get(`/api/feedback/${createdFeedbackId}`)
      .set('Authorization', `Bearer ${student2Token}`);
    assert.equal(otherStudentRes.status, 403);
  });

  it('handles full complaint lifecycle, student isolation, and anonymous privacy', async () => {
    const cmpRes = await request(app)
      .post('/api/complaints')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        title: 'Cold sambar at counter 1',
        category: 'Food served cold',
        mealType: 'Breakfast',
        mealDate: new Date().toISOString().slice(0, 10),
        mealId: createdMealId,
        description: 'The sambar container warmer was switched off at 8:30 AM.',
        isAnonymous: true,
      });

    assert.equal(cmpRes.status, 201);
    assert.equal(cmpRes.body.data.complaint.status, 'Pending');
    assert.ok(cmpRes.body.data.complaint.complaintNumber.startsWith('MM-'));
    createdComplaintId = cmpRes.body.data.complaint._id;

    // Another student cannot access this complaint
    const otherRes = await request(app)
      .get(`/api/complaints/${createdComplaintId}`)
      .set('Authorization', `Bearer ${student2Token}`);
    assert.equal(otherRes.status, 403);

    // Management updates status and responds, and identity stays hidden
    const statusRes = await request(app)
      .patch(`/api/complaints/${createdComplaintId}/status`)
      .set('Authorization', `Bearer ${managerToken}`)
      .send({ status: 'Under Review', note: 'Checking kitchen burner' });
    assert.equal(statusRes.status, 200);
    assert.equal(statusRes.body.data.complaint.status, 'Under Review');
    assert.equal(statusRes.body.data.complaint.studentId, undefined);
    assert.equal(statusRes.body.data.complaint.submittedBy.name, 'Anonymous Student');

    const respRes = await request(app)
      .post(`/api/complaints/${createdComplaintId}/responses`)
      .set('Authorization', `Bearer ${managerToken}`)
      .send({ message: 'We have turned on the backup warmer.' });
    assert.equal(respRes.status, 201);
    assert.equal(respRes.body.data.complaint.responses.length, 1);

    // Student receives notifications
    const notifRes = await request(app)
      .get('/api/notifications')
      .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(notifRes.status, 200);
    assert.ok(notifRes.body.data.notifications.length >= 2);
  });

  it('exports sanitized CSV reports for management', async () => {
    const csvRes = await request(app)
      .get('/api/reports/complaints?format=csv')
      .set('Authorization', `Bearer ${managerToken}`);
    assert.equal(csvRes.status, 200);
    assert.match(csvRes.headers['content-type'], /text\/csv/);
    assert.ok(csvRes.text.includes('Anonymous Student'));
    assert.ok(!csvRes.text.includes('Alice Student'));
  });
});
