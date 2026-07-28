require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/tempsms';

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, default: 'user' }
});

const User = mongoose.models.User || mongoose.model('User', userSchema);

async function resetPassword() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('MongoDB Connected...');

    const adminEmail = 'Aungaungaug15@gmail.com';
    const newPassword = '254427Aa@';
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Admin Account ၏ Email နှင့် Password ကို Update ပြုလုပ်ခြင်း
    const result = await User.findOneAndUpdate(
      { email: /^aungaungaug15@gmail\.com$/i },
      { email: adminEmail, password: hashedPassword, role: 'admin' },
      { new: true, upsert: true }
    );

    console.log('Admin account credentials updated successfully!');
    console.log(`Email: ${result.email}`);

    process.exit(0);
  } catch (err) {
    console.error('Error updating password:', err);
    process.exit(1);
  }
}

resetPassword();
