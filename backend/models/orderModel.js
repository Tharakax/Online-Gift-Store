const mongoose = require("mongoose");

// Schema for individual items within an order
const subItemSchema = new mongoose.Schema({
    name: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true, default: 1 },
    image: { type: String },
    category: { type: String },
    // Occasion specific fields
    deliveryDate: { type: String }, // e.g., 'YYYY-MM-DD'
    message: { type: String },
    product: {
        type: mongoose.Schema.Types.Mixed,
        required: true,
        ref: 'Product'
    }
}, { _id: false });

// Schema for the delivery address of an order
const shippingAddressSchema = new mongoose.Schema({
    address: { type: String, required: true },
    city: { type: String, required: true },
    postalCode: { type: String, required: true },
    country: { type: String, required: true }
}, { _id: false });

// Main schema for user orders, including items, pricing, and shipping status
const orderSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User'
    },
    orderItems: [subItemSchema],
    shippingAddress: shippingAddressSchema,
    paymentMethodType: {
        type: String,
        required: true,
        enum: ['Credit Card', 'Debit Card', 'Cash on Delivery', 'PayPal', 'Other']
    },
    taxPrice: {
        type: Number,
        required: true,
        default: 0.0
    },
    shippingPrice: {
        type: Number,
        required: true,
        default: 0.0
    },
    discountPrice: {
        type: Number,
        required: true,
        default: 0.0
    },
    totalPrice: {
        type: Number,
        required: true,
        default: 0.0
    },
    transactionId: {
        type: String,
    },
    isPaid: {
        type: Boolean,
        required: true,
        default: false
    },
    paidAt: {
        type: Date
    },
    isDelivered: {
        type: Boolean,
        required: true,
        default: false
    },
    deliveredAt: {
        type: Date
    },
    isRefunded: {
        type: Boolean,
        required: true,
        default: false
    },
    refundAmount: {
        type: Number,
        required: true,
        default: 0.0
    },
    status: {
        type: String,
        required: true,
        enum: ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'],
        default: 'Pending'
    }
}, { timestamps: true });

module.exports = mongoose.model("Order", orderSchema);
