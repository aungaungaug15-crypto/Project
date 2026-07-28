const express = require('express');
const router = express.Router();
const smsController = require('../controllers/smsController');
const { isAuthenticated } = require('../middleware/authMiddleware');

// Dashboard Router
router.get('/dashboard', isAuthenticated, smsController.getDashboard);

// Country အလိုက် ဖုန်းနံပါတ်များကြည့်ရန် Route
router.get('/country/:country', isAuthenticated, smsController.getNumbersByCountry);

// SMS စာများကြည့်ရန် Route
router.get('/messages/:numberId', isAuthenticated, smsController.getSMSMessages);

module.exports = router;
