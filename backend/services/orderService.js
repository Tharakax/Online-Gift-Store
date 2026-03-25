const Order = require('../models/orderModel');

// Create a new order and generate a transaction ID if required
const createOrder = async (orderData) => {
    const {
        user,
        orderItems,
        shippingAddress,
        paymentMethodType,
        taxPrice,
        shippingPrice,
        discountPrice,
        totalPrice
    } = orderData;

    if (!orderItems || orderItems.length === 0) {
        throw new Error('No items in order');
    }

    const order = new Order({
        user,
        orderItems,
        shippingAddress,
        paymentMethodType,
        taxPrice,
        shippingPrice,
        discountPrice,
        totalPrice,
        transactionId: paymentMethodType !== 'Cash on Delivery' ? `TXN${Date.now()}${Math.floor(Math.random() * 1000)}` : null,
        // Defaulting to true for now since we don't have a real payment gateway hooked up
        isPaid: paymentMethodType !== 'Cash on Delivery',
        paidAt: paymentMethodType !== 'Cash on Delivery' ? Date.now() : null
    });

    const createdOrder = await order.save();
    return createdOrder;
};

// Functions below are stubs for future admin/user views
// Retrieve an order by its ID, populating user details
const getOrderById = async (id) => {
    return await Order.findById(id).populate('user', 'name email');
};

// Retrieve all orders placed by a specific user
const getUserOrders = async (userId) => {
    return await Order.find({ user: userId }).sort({ createdAt: -1 });
};

// Retrieve all orders in the system, populating basic user details
const getAllOrders = async () => {
    return await Order.find({}).populate('user', 'id name').sort({ createdAt: -1 });
};

module.exports = {
    createOrder,
    getOrderById,
    getUserOrders,
    getAllOrders
};
