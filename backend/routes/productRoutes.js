const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { protect, admin } = require('../middlewares/authMiddleware');

router.route('/')
    .get(productController.getProducts)
    .post(protect, admin, productController.createProduct);

router.route('/reviewed/all')
    .get(protect, productController.getReviewedProducts);

router.route('/:id')
    .get(productController.getProduct)
    .put(protect, admin, productController.updateProduct)
    .delete(protect, admin, productController.deleteProduct);

router.route('/:id/reviews')
    .post(protect, productController.createProductReview);

module.exports = router;
