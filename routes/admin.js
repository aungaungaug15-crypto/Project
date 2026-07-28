const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');

// Middleware for Admin Check
const isAdmin = (req, res, next) => {
  if (req.session && req.session.role === 'admin') {
    return next();
  }
  res.status(403).send('Access Denied: Admins Only');
};

router.use(isAdmin);

router.get('/', adminController.getAdminDashboard);
router.post('/add-number', adminController.addPhoneNumber);
router.post('/delete-number/:id', adminController.deletePhoneNumber);
router.post('/update-account', adminController.updateAdminAccount); // Password/Email ပြောင်းရန် Route

module.exports = router;
