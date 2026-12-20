require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Service = require('./models/Service');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  // Clear existing data
  await User.deleteMany({});
  await Service.deleteMany({});

  // Create users
  const user1 = await User.create({ name: 'Rahul Sharma', email: 'rahul@gmail.com', password: 'password123', role: 'user' });
  const user2 = await User.create({ name: 'Priya Singh', email: 'priya@gmail.com', password: 'password123', role: 'user' });

  // Create approvers
  const approver1 = await User.create({ name: 'Dr. Anil Kumar', email: 'anil@gov.in', password: 'approver123', role: 'approver' });
  const approver2 = await User.create({ name: 'Ms. Sunita Verma', email: 'sunita@gov.in', password: 'approver123', role: 'approver' });
  const approver3 = await User.create({ name: 'Mr. Rajan Mehta', email: 'rajan@gov.in', password: 'approver123', role: 'approver' });

  // Create services with fixed approver sequences
  await Service.create({
    name: 'Document Verification',
    description: 'Verification of  documents',
    approvers: [approver1._id, approver2._id]
  });

  await Service.create({
    name: 'Hostel Allotment',
    description: 'Changing of hostel room or allotment',
    approvers: [approver2._id, approver3._id]
  });

  await Service.create({
    name: 'Branch Change',
    description: 'Request for changing branch',
    approvers: [approver1._id, approver2._id, approver3._id]
  });

  console.log('\n✅ Database seeded successfully!\n');
  console.log('--- USER ACCOUNTS ---');
  console.log('Email: rahul@gmail.com     | Password: password123 | Role: User');
  console.log('Email: priya@gmail.com     | Password: password123 | Role: User');
  console.log('\n--- APPROVER ACCOUNTS ---');
  console.log('Email: anil@gov.in         | Password: approver123 | Role: Approver (Step 1)');
  console.log('Email: sunita@gov.in       | Password: approver123 | Role: Approver (Step 2)');
  console.log('Email: rajan@gov.in        | Password: approver123 | Role: Approver (Step 3)');

  mongoose.disconnect();
}

seed().catch(console.error);