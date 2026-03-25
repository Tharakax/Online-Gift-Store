const express = require('express');
const router = express.Router();
const paymentMethodController = require('../controllers/paymentMethodController');
const { protect } = require('../middlewares/authMiddleware');

// Routes to manage a logged-in user's payment methods
router.post('/', protect, paymentMethodController.addPaymentMethod);
router.get('/', protect, paymentMethodController.getPaymentMethods);
router.delete('/:id', protect, paymentMethodController.deletePaymentMethod);
router.put('/:id', protect, paymentMethodController.updatePaymentMethod);

module.exports = router;
