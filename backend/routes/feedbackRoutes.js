const express = require('express');
const router = express.Router();
const { createFeedback, getFeedbacks, updateFeedbackStatus } = require('../controllers/feedbackController');
const { protect, admin } = require('../middlewares/authMiddleware');

router.post('/', createFeedback);
router.get('/', protect, admin, getFeedbacks);
router.put('/:id', protect, admin, updateFeedbackStatus);

module.exports = router;
