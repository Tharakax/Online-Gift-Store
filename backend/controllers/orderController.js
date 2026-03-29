const orderService = require('../services/orderService');
const Notification = require('../models/notificationModel');

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
// Handles the creation of a new order by verifying order items and calculating totals.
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
        
        // Notification for successful order placement
        await Notification.create({
            user: req.user._id,
            message: `Order placed successfully! [ID: ${createdOrder._id.toString().substring(0, 8)}]`,
            orderId: createdOrder._id
        });

        return res.status(201).json({
            success: true,
            data: createdOrder
        });

    } catch (error) {
        console.error("Order Creation Error: ", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
// Retrieves all orders associated with the currently authenticated user.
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

// @desc    Get all orders
// @route   GET /api/orders
// @access  Private/Admin
// Retrieves all orders in the database for admin view.
const getOrders = async (req, res) => {
    try {
        const orders = await orderService.getAllOrders();
        res.status(200).json({
            success: true,
            data: orders
        });
    } catch (error) {
        console.error("Fetch All Orders Error: ", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
// Updates the status of an existing order and sets delivery details if applicable.
const updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const order = await orderService.getOrderById(req.params.id);

        if (!order) {
            return res.status(404).json({ success: false, message: 'Order not found' });
        }

        if (order.status === 'Delivered' || order.status === 'Cancelled') {
            return res.status(400).json({ success: false, message: `Status of ${order.status} order cannot be changed` });
        }

        order.status = status;
        if (status === 'Delivered') {
            order.isDelivered = true;
            order.deliveredAt = Date.now();
        }

        const updatedOrder = await order.save();

        // Notification for order status update
        await Notification.create({
            user: updatedOrder.user._id || updatedOrder.user,
            message: `Your order status changed to: ${status}`,
            orderId: updatedOrder._id
        });

        res.status(200).json({
            success: true,
            data: updatedOrder
        });
    } catch (error) {
        console.error("Update Order Status Error: ", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Cancel an order
// @route   PUT /api/orders/:id/cancel
// @access  Private
// Allows a user to cancel their order if it hasn't been shipped or processed yet.
const cancelOrder = async (req, res) => {
    try {
        const order = await orderService.getOrderById(req.params.id);

        if (!order) {
            return res.status(404).json({ success: false, message: 'Order not found' });
        }

        // Check ownership
        if (order.user._id.toString() !== req.user._id.toString()) {
            return res.status(401).json({ success: false, message: 'Not authorized to cancel this order' });
        }

        if (order.status !== 'Pending' && order.status !== 'Processing') {
            return res.status(400).json({
                success: false,
                message: `Order cannot be cancelled because it is already ${order.status.toLowerCase()}`
            });
        }

        order.status = 'Cancelled';
        
        // If the order was already paid, mark it as refunded and set the refund amount
        if (order.isPaid) {
            order.isRefunded = true;
            order.refundedAt = Date.now();
            order.refundAmount = order.totalPrice;
        }

        const updatedOrder = await order.save();

        // Notification for order cancellation
        await Notification.create({
            user: req.user._id,
            message: `Order cancelled successfully. [ID: ${updatedOrder._id.toString().substring(0, 8)}]`,
            orderId: updatedOrder._id
        });

        res.status(200).json({
            success: true,
            data: updatedOrder
        });
    } catch (error) {
        console.error("Cancel Order Error: ", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    addOrderItems,
    getMyOrders,
    getOrders,
    updateOrderStatus,
    cancelOrder
};
