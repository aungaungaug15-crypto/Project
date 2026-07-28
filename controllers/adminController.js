const PhoneNumber = require('../models/PhoneNumber');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// User Model ကို ယူယူခြင်း
const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, default: 'user' }
});
const User = mongoose.models.User || mongoose.model('User', userSchema);

exports.getAdminDashboard = async (req, res) => {
  try {
    const numbers = await PhoneNumber.find().sort({ createdAt: -1 });
    const adminPath = process.env.ADMIN_PATH || '/admin';
    res.render('admin', {
      title: 'Admin Dashboard',
      numbers,
      adminPath,
      user: req.session,
      msg: req.query.msg || null,
      error: req.query.error || null
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
};

exports.addPhoneNumber = async (req, res) => {
  try {
    const { country, phoneNumber } = req.body;
    const adminPath = process.env.ADMIN_PATH || '/admin';

    if (!country || !phoneNumber) {
      return res.status(400).send('Country and Phone Number are required.');
    }

    const newNumber = new PhoneNumber({
      country: country.trim(),
      number: phoneNumber.trim()
    });

    await newNumber.save();
    res.redirect(adminPath);
  } catch (err) {
    console.error('Error adding phone number:', err);
    if (err.code === 11000) {
      return res.status(400).send('Error: This phone number already exists in database!');
    }
    res.status(500).send(`Error adding phone number: ${err.message}`);
  }
};

exports.deletePhoneNumber = async (req, res) => {
  try {
    const { id } = req.params;
    const adminPath = process.env.ADMIN_PATH || '/admin';

    await PhoneNumber.findByIdAndDelete(id);
    res.redirect(adminPath);
  } catch (err) {
    console.error(err);
    res.status(500).send('Error deleting phone number');
  }
};

// Admin Account (Email/Password) Update ပြုလုပ်ရန်
exports.updateAdminAccount = async (req, res) => {
  try {
    const adminPath = process.env.ADMIN_PATH || '/admin';
    const { email, currentPassword, newPassword } = req.body;
    const adminId = req.session.userId;

    const admin = await User.findById(adminId);
    if (!admin) {
      return res.redirect(`${adminPath}?error=Admin account not found`);
    }

    // Password ပြောင်းလိုပါက လက်ရှိ Password အမှန်ဟုတ်မဟုတ် စစ်ဆေးခြင်း
    if (newPassword && newPassword.trim() !== '') {
      if (!currentPassword) {
        return res.redirect(`${adminPath}?error=Current password is required to set new password`);
      }

      const isMatch = await bcrypt.compare(currentPassword, admin.password);
      if (!isMatch) {
        return res.redirect(`${adminPath}?error=Incorrect current password`);
      }

      admin.password = await bcrypt.hash(newPassword.trim(), 10);
    }

    // Email/Username ပြောင်းလဲခြင်း
    if (email && email.trim() !== '') {
      admin.email = email.trim();
      req.session.email = admin.email; // Session ပါ update ပြုလုပ်ခြင်း
    }

    await admin.save();
    res.redirect(`${adminPath}?msg=Admin account updated successfully!`);
  } catch (err) {
    console.error(err);
    const adminPath = process.env.ADMIN_PATH || '/admin';
    res.redirect(`${adminPath}?error=${encodeURIComponent(err.message)}`);
  }
};
