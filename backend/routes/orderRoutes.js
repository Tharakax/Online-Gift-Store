const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { protect, admin } = require('../middlewares/authMiddleware');

// User specific order routes
router.post('/', protect, orderController.addOrderItems);
router.get('/myorders', protect, orderController.getMyOrders);
router.put('/:id/cancel', protect, orderController.cancelOrder);

// Admin specific order management routes
router.get('/', protect, admin, orderController.getOrders);
router.put('/:id/status', protect, admin, orderController.updateOrderStatus);

module.exports = router;
