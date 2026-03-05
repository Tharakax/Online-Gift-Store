const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { protect } = require('../middlewares/authMiddleware');

router.post('/', protect, orderController.addOrderItems);
router.get('/myorders', protect, orderController.getMyOrders);

module.exports = router;
