const User = require('../models/User');
const bcrypt = require('bcrypt');

// Render Dashboard
const getDashboard = async (req, res) => {
  try {
    const user = await User.findById(req.session.userId);
    if (!user) {
      return res.redirect('/login');
    }
    res.render('dashboard', { user });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).send('Internal Server Error');
  }
};

// Render Profile Page
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.session.userId);
    if (!user) {
      return res.redirect('/login');
    }
    res.render('profile', { user, error: null, success: req.query.success || null });
  } catch (error) {
    console.error('Profile get error:', error);
    res.status(500).send('Internal Server Error');
  }
};

// Update Profile
const postProfile = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.session.userId);
    if (!user) {
      return res.redirect('/login');
    }

    if (newPassword) {
      if (!currentPassword) {
        return res.render('profile', { user, error: 'Current password is required to set a new password', success: null });
      }
      const isMatch = await bcrypt.compare(currentPassword, user.password);
      if (!isMatch) {
        return res.render('profile', { user, error: 'Current password is incorrect', success: null });
      }
      user.password = await bcrypt.hash(newPassword, 10);
      await user.save();
    }

    res.render('profile', { user, error: null, success: 'Profile updated successfully!' });
  } catch (error) {
    console.error('Profile update error:', error);
    res.render('profile', { user: req.body, error: 'An error occurred while updating profile.', success: null });
  }
};

module.exports = {
  getDashboard,
  getProfile,
  postProfile
};
