const orderService = require('../services/orderService');

// Create a new order with the provided items and details
const addOrderItems = async (req, res) => {
    try {
        const {
            orderItems,
            shippingAddress,
            paymentMethodType,
            taxPrice,
            shippingPrice,
            discountPrice,
            totalPrice,
        } = req.body;

        // Validate that order contains items
        if (!orderItems || orderItems.length === 0) {
            return res.status(400).json({ success: false, message: 'No order items' });
        }

        const orderData = {
            user: req.user._id, // Set by `protect` middleware
            orderItems,
            shippingAddress,
            paymentMethodType: paymentMethodType || 'Credit Card',
            taxPrice,
            shippingPrice,
            discountPrice,
            totalPrice
        };

        // Save the new order to the database
        const createdOrder = await orderService.createOrder(orderData);

        return res.status(201).json({
            success: true,
            data: createdOrder
        });

    } catch (error) {
        console.error("Order Creation Error: ", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// Retrieve all orders for the currently authenticated user
const getMyOrders = async (req, res) => {
    try {
        const orders = await orderService.getUserOrders(req.user._id);
        res.status(200).json({
            success: true,
            count: orders.length,
            data: orders
        });
    } catch (error) {
        console.error("Fetch User Orders Error: ", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// Export order controller methods
module.exports = {
    addOrderItems,
    getMyOrders
};
