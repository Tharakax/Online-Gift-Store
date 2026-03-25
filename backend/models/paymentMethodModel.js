const mongoose = require("mongoose");

// Schema for storing user payment methods
const paymentMethodSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        cardNumber: {
            type: String,
            required: true
        },
        cardName: {
            type: String,
            required: true,
            trim: true
        },
        expireDate: {
            type: String,
            required: true,
            trim: true
        },
        cvc: {
            type: String,
            required: true,
            trim: true
        },
        cardType: {
            type: String,
            required: true
        },
        isDefault: {
            type: Boolean,
            default: false
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("PaymentMethod", paymentMethodSchema);
