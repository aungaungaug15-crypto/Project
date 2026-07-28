const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const User = require('../models/User');

// Nodemailer Transporter Setup
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// Login Page
exports.getLogin = (req, res) => {
  res.render('login', { 
    title: 'Login - TempSMS Express', 
    error: req.query.error || null, 
    msg: req.query.msg || null 
  });
};

// Register Page
exports.getRegister = (req, res) => {
  res.render('register', { title: 'Register - TempSMS Express', error: null });
};

// First Registered Account becomes Admin, rest require Email Verification
exports.postRegister = async (req, res) => {
    try {
                const { email, password } = req.body;
        if (!email) {
            return res.render('register', { title: 'Register', error: 'Email is required.' });
        }
        const cleanEmail = email.trim().toLowerCase();


        const existingUser = await User.findOne({ email: cleanEmail });
        if (existingUser) {
            if (!existingUser.isVerified) {
                await User.deleteOne({ email: cleanEmail });
            } else {
                return res.render('register', { title: 'Register', error: 'Email address is already registered.' });
            }
        }

        const hashedPassword = await bcrypt.hash(password, 10);

    
    // Database ထဲတွင် User ရှိ မရှိ စစ်ဆေးခြင်း
    const userCount = await User.countDocuments({});
    
    // ပထမဆုံး အကောင့် ဖြစ်ပါက Admin အဖြစ် သတ်မှတ်မည်
    const isFirstAccount = userCount === 0;

    if (isFirstAccount) {
      const adminUser = new User({
        email: cleanEmail,
        password: hashedPassword,
        role: 'admin',
        isVerified: true
      });

      await adminUser.save();

      return res.render('login', { 
        title: 'Login', 
        error: null, 
        msg: 'First account created successfully as ADMIN! You can now log in.' 
      });
    }

    // နောက်မှ Register လုပ်သူများအတွက် Email Verification Token ထုတ်ပေးခြင်း
    const token = crypto.randomBytes(32).toString('hex');
    const newUser = new User({
      email: cleanEmail,
      password: hashedPassword,
      role: 'user',
      isVerified: false,
      verificationToken: token
    });

    await newUser.save();

    // Confirmation Email ပို့ပေးခြင်း
    const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
    const confirmUrl = `${baseUrl}/auth/verify-email?token=${token}`;

    const mailOptions = {
      from: `"TempSMS Express" <${process.env.EMAIL_USER}>`,
      to: cleanEmail,
      subject: 'Confirm your TempSMS Express Account',
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; background: #0f172a; color: #fff; border-radius: 10px;">
          <h2>Account Verification Required</h2>
          <p>Please confirm your email address by clicking the button below:</p>
          <a href="${confirmUrl}" style="display: inline-block; padding: 10px 20px; background: #3b82f6; color: white; text-decoration: none; border-radius: 5px; font-weight: bold; margin: 15px 0;">Verify Email Address</a>
          <p style="color: #94a3b8; font-size: 0.85rem;">If you did not create an account, please ignore this email.</p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);

    res.render('login', { 
      title: 'Login', 
      error: null, 
      msg: 'Registration successful! Please check your Gmail inbox to verify your account.' 
    });

  } catch (err) {
    console.error(err);
    res.render('register', { title: 'Register', error: 'Error during registration.' });
  }
};

// Verify Email Link Controller
exports.verifyEmail = async (req, res) => {
  try {
    const { token } = req.query;
    if (!token) {
      return res.redirect('/auth/login?error=Invalid verification link.');
    }

    const user = await User.findOne({ verificationToken: token });
    if (!user) {
      return res.redirect('/auth/login?error=Invalid or expired verification link.');
    }

    user.isVerified = true;
    user.verificationToken = undefined;
    await user.save();

    res.redirect('/auth/login?msg=Email confirmed successfully! You can now log in.');
  } catch (err) {
    console.error(err);
    res.redirect('/auth/login?error=Error verifying email.');
  }
};

// OTP Verification (phone/email OTP)
exports.verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    const renderParams = {
      title: 'Verify OTP',
      email: email || '',
      error: null
    };

    if (!email || !otp) {
      renderParams.error = 'Email and OTP are required.';
      return res.render('auth/verify-otp', renderParams);
    }

    const user = await User.findOne({ email: email.trim().toLowerCase(), otpCode: otp });
    if (!user) {
      renderParams.error = 'Invalid OTP or email.';
      return res.render('auth/verify-otp', renderParams);
    }

    if (user.otpExpires && user.otpExpires < Date.now()) {
      renderParams.error = 'OTP has expired. Please request a new one.';
      return res.render('auth/verify-otp', renderParams);
    }

    user.isVerified = true;
    user.otpCode = undefined;
    user.otpExpires = undefined;
    await user.save();

    return res.redirect('/auth/login?msg=OTP verified! You can now log in.');
  } catch (err) {
    console.error('verifyOtp error:', err);
    res.render('auth/verify-otp', { title: 'Verify OTP', email: req.body.email || '', error: 'Verification error.' });
  }
};

// User Login (isVerified စစ်ဆေးခြင်း)
exports.postLogin = async (req, res) => {
  try {
        const { email, password } = req.body;
        if (!email) {
            return res.render('login', { title: 'Login', error: 'Email is required.' });
        }
        const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user) {
      return res.render('login', { title: 'Login', error: 'Invalid email or password', msg: null });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.render('login', { title: 'Login', error: 'Invalid email or password', msg: null });
    }

    if (!user.isVerified && user.role !== 'admin') {
      return res.render('login', { 
        title: 'Login', 
        error: 'Your email is not verified yet. Please check your Gmail inbox.', 
        msg: null 
      });
    }

    req.session.userId = user._id;
    req.session.email = user.email;
    req.session.role = user.role;

    res.redirect('/dashboard');
  } catch (err) {
    console.error(err);
    res.render('login', { title: 'Login', error: 'Login error occurred.', msg: null });
  }
};

// Logout
exports.logout = (req, res) => {
  req.session.destroy(err => {
    if (err) console.error(err);
    res.redirect('/auth/login');
  });
};

// Profile & Password Update Logic
exports.updateProfile = async (req, res) => {
  try {
    const { email, currentPassword, newPassword } = req.body;
    const userId = req.session.userId;
    const redirectUrl = req.session.role === 'admin' 
      ? (process.env.ADMIN_PATH || '/admin') 
      : '/dashboard';

    const user = await User.findById(userId);
    if (!user) {
      return res.redirect(`${redirectUrl}?error=Account not found`);
    }

    if (newPassword && newPassword.trim() !== '') {
      if (!currentPassword) {
        return res.redirect(`${redirectUrl}?error=Current password is required to change password`);
      }

      const isMatch = await bcrypt.compare(currentPassword, user.password);
      if (!isMatch) {
        return res.redirect(`${redirectUrl}?error=Incorrect current password`);
      }

      user.password = await bcrypt.hash(newPassword.trim(), 10);
    }

    if (email && email.trim() !== '') {
      user.email = email.trim();
      req.session.email = user.email;
    }

    await user.save();
    res.redirect(`${redirectUrl}?msg=Account profile updated successfully!`);
  } catch (err) {
    console.error(err);
    const redirectUrl = req.session.role === 'admin' 
      ? (process.env.ADMIN_PATH || '/admin') 
      : '/dashboard';
    res.redirect(`${redirectUrl}?error=${encodeURIComponent(err.message)}`);
  }
};
