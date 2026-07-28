require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const connectDB = require('./config/db');

const createAdmin = async () => {
  await connectDB();
  
  const adminEmail = 'admin@tempsms.com';
  const existingAdmin = await User.findOne({ email: adminEmail });

  if (existingAdmin) {
    console.log('⚠️  Admin account ရှိပြီးသားဖြစ်ပါသည်။');
    process.exit(0);
  }

  const hashedPassword = await bcrypt.hash('admin12345', 10);
  const admin = new User({
    name: 'System Admin',
    email: adminEmail,
    password: hashedPassword,
    role: 'admin'
  });

  await admin.save();
  console.log('✅ Admin Account ဖန်တီးမှု အောင်မြင်ပါသည်။');
  console.log('-----------------------------------');
  console.log('Email      : admin@tempsms.com');
  console.log('Password   : admin12345');
  console.log(`Admin Path : ${process.env.ADMIN_PATH || '/admin'}`);
  console.log('-----------------------------------');
  process.exit(0);
};

createAdmin();
