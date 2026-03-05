const orderService = require('../services/orderService');

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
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

module.exports = {
    addOrderItems
};
