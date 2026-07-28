const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { isAdmin } = require('../middleware/authMiddleware');

// Admin Dashboard
router.get('/', isAdmin, adminController.getAdminDashboard);

// Add Phone Number
router.post('/add-number', isAdmin, adminController.addPhoneNumber);

// Delete Phone Number
router.post('/delete-number/:id', isAdmin, adminController.deletePhoneNumber);

module.exports = router;
