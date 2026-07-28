require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// MongoDB Connection String
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/tempsms';

// User Schema (အကယ်၍ User Model သီးသန့်ရှိလျှင် သုံးရန်)
const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, default: 'user' }
});

const User = mongoose.models.User || mongoose.model('User', userSchema);

async function updateAccounts() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('MongoDB Connected...');

    // 1. User account ဖြစ်သော 'aungaungaug15@gmail.com' ကို ဖျက်ခြင်း (Case insensitive)
    const deletedUser = await User.deleteMany({ email: /^aungaungaug15@gmail\.com$/i, role: 'user' });
    console.log(`Deleted ${deletedUser.deletedCount} old user account(s).`);

    // 2. Admin account အသစ်အတွက် Password ကို Hash လုပ်ခြင်း
    const adminEmail = 'Aungaungaug15@gmail.com';
    const rawPassword = '254427Aa';
    const hashedPassword = await bcrypt.hash(rawPassword, 10);

    // 3. Admin account ရှိပြီးသားဆိုရင် Update လုပ်၊ မရှိသေးရင် အသစ်ဆောက်ပေးခြင်း
    const adminUser = await User.findOneAndUpdate(
      { email: /^aungaungaug15@gmail\.com$/i }, // Email တူတာကို စုတ်ထုတ် စစ်ဆေးခြင်း
      {
        email: adminEmail,
        password: hashedPassword,
        role: 'admin'
      },
      { upsert: true, new: true }
    );

    console.log('Admin account successfully updated/created!');
    console.log(`Email: ${adminUser.email}`);
    console.log(`Role: ${adminUser.role}`);

    process.exit(0);
  } catch (err) {
    console.error('Error updating accounts:', err);
    process.exit(1);
  }
}

updateAccounts();
