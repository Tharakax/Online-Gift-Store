const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { protect, admin } = require('../middlewares/authMiddleware');

// Public user authentication routes
router.post('/register', userController.registerUser);
router.post('/login', userController.loginUser);

// Protected routes to manage user's own profile and preferences
router.post('/address', protect, userController.addUserAddress);
router.put('/password', protect, userController.updatePassword);
router.put('/profile', protect, userController.updateUserProfile);

// Admin routes for managing platform users
router.route('/')
    .get(protect, admin, userController.getUsers);

router.route('/:id')
    .put(protect, admin, userController.updateUser)
    .delete(protect, admin, userController.deleteUser);

module.exports = router;
