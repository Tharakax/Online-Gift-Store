const Feedback = require('../models/feedbackModel');

// @desc    Create new feedback
// @route   POST /api/feedbacks
// @access  Public
const createFeedback = async (req, res) => {
    try {
        const { name, email, subject, message } = req.body;

        if (!name || !email || !subject || !message) {
            return res.status(400).json({ success: false, message: 'Please provide all fields' });
        }

        const feedback = await Feedback.create({
            name,
            email,
            subject,
            message
        });

        res.status(201).json({ success: true, data: feedback });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Get all feedbacks
// @route   GET /api/feedbacks
// @access  Private/Admin
const getFeedbacks = async (req, res) => {
    try {
        const feedbacks = await Feedback.find({}).sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: feedbacks });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Update feedback status
// @route   PUT /api/feedbacks/:id
// @access  Private/Admin
const updateFeedbackStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const feedback = await Feedback.findById(req.params.id);

        if (!feedback) {
            return res.status(404).json({ success: false, message: 'Feedback not found' });
        }

        feedback.status = status || feedback.status;
        const updatedFeedback = await feedback.save();

        res.status(200).json({ success: true, data: updatedFeedback });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    createFeedback,
    getFeedbacks,
    updateFeedbackStatus
};
