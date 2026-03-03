const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { protect } = require('../middlewares/authMiddleware');

router.post('/register', userController.registerUser);
router.post('/login', userController.loginUser);
router.post('/address', protect, userController.addUserAddress);
router.put('/password', protect, userController.updatePassword);

module.exports = router;
