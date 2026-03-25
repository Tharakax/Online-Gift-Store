const express = require('express');
const router = express.Router();
const { createFeedback, getFeedbacks, updateFeedbackStatus } = require('../controllers/feedbackController');
const { protect, admin } = require('../middlewares/authMiddleware');

// Public route to submit new feedback
router.post('/', createFeedback);

// Admin-protected routes to view all feedback and update status
router.get('/', protect, admin, getFeedbacks);
router.put('/:id', protect, admin, updateFeedbackStatus);

module.exports = router;
