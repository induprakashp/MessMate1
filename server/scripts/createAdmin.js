const bcrypt = require('bcryptjs');
const { connectDB, disconnectDB } = require('../config/db');
const User = require('../models/User');

async function createAdmin() {
  const name = process.env.ADMIN_NAME || 'Hostel Mess Supervisor';
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';

  if (!email || !password) {
    console.error('Error: ADMIN_EMAIL and ADMIN_PASSWORD environment variables are required.');
    process.exit(1);
  }

  await connectDB();

  const existing = await User.findOne({ email });
  if (existing) {
    console.log(`Management account already exists for ${email} (role: ${existing.role}).`);
    await disconnectDB();
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const admin = await User.create({
    name,
    email,
    passwordHash,
    role: 'management',
    isActive: true,
  });

  console.log(`Management account created successfully: ${admin.email}`);
  await disconnectDB();
}

createAdmin().catch(async (err) => {
  console.error('Failed to create management account:', err);
  await disconnectDB();
  process.exit(1);
});
