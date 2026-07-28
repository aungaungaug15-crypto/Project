const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Account Profile Update ပြုလုပ်ရန် Route
router.post('/update-profile', authController.updateProfile);

module.exports = router;
