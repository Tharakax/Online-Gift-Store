const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { protect, admin } = require('../middlewares/authMiddleware');

router.post('/', protect, orderController.addOrderItems);
router.get('/', protect, admin, orderController.getOrders);
router.get('/myorders', protect, orderController.getMyOrders);
router.put('/:id/status', protect, admin, orderController.updateOrderStatus);
router.put('/:id/cancel', protect, orderController.cancelOrder);

module.exports = router;
