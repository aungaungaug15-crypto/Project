require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/tempsms';

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, default: 'user' },
  isVerified: { type: Boolean, default: false }
});

const User = mongoose.models.User || mongoose.model('User', userSchema);

async function resetUsers() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('MongoDB Connected...');

    // ၁။ အကောင့်ဟောင်းများ အားလုံးကို ဖျက်ထုတ်ခြင်း
    const deleteResult = await User.deleteMany({});
    console.log(`Deleted ${deleteResult.deletedCount} old user accounts.`);

    // ၂။ Admin Account အသစ်ကို ပြန်လည်ဖန်တီးပေးခြင်း
    const adminEmail = 'aungaungaug15@gmail.com';
    const adminPassword = '254427Aa@';
    const hashedPassword = await bcrypt.hash(adminPassword, 10);

    const adminUser = new User({
      email: adminEmail,
      password: hashedPassword,
      role: 'admin',
      isVerified: true
    });

    await adminUser.save();
    console.log('New Admin account created successfully!');
    console.log(`Email: ${adminEmail}`);

    process.exit(0);
  } catch (err) {
    console.error('Error resetting users:', err);
    process.exit(1);
  }
}

resetUsers();
