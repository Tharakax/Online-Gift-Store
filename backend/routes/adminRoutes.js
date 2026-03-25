const express = require('express');
const router = express.Router();
const { getDashboardStats } = require('../controllers/adminController');
const { protect, admin } = require('../middlewares/authMiddleware');

// Route for fetching dashboard statistics (Admin only)
router.get('/stats', protect, admin, getDashboardStats);

module.exports = router;
