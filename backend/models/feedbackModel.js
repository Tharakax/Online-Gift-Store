const mongoose = require('mongoose');

// Define the schema for user feedback and contact messages
const feedbackSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },
        email: {
            type: String,
            required: true,
            trim: true,
            lowercase: true
        },
        subject: {
            type: String,
            required: true,
            trim: true
        },
        message: {
            type: String,
            required: true
        },
        status: {
            type: String,
            enum: ['unread', 'read', 'replied'],
            default: 'unread'
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model('Feedback', feedbackSchema);
