const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

router.get('/login', authController.getLogin);
router.post('/login', authController.postLogin);

router.get('/register', authController.getRegister);
router.post('/register', authController.postRegister);

// OTP Verification
router.get('/verify-otp', (req, res) => {
  res.render('auth/verify-otp', {
    title: 'Verify OTP',
    email: req.query.email || '',
    error: null
  });
});

router.post('/verify-otp', authController.verifyOtp);

// Email verification link
router.get('/verify-email', authController.verifyEmail);

router.get('/logout', authController.logout);
router.post('/update-profile', authController.updateProfile);

module.exports = router;
