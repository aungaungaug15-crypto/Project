require('dotenv').config();
const mongoose = require('mongoose');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/tempsms';

async function wipeData() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('MongoDB Connected...');

    // User Collection ကို အပြီးတိုင် ဖျက်ထုတ်ခြင်း
    await mongoose.connection.db.dropCollection('users').catch(() => console.log('Users collection is already empty.'));
    
    console.log('All previous accounts (Users & Admins) have been wiped out!');
    process.exit(0);
  } catch (err) {
    console.error('Error wiping accounts:', err);
    process.exit(1);
  }
}

wipeData();
