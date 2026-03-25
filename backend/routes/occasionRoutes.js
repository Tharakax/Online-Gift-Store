const express = require('express');
const router = express.Router();
const {
    createOccasion,
    getOccasions,
    getOccasionById,
    updateOccasion,
    deleteOccasion
} = require('../controllers/occasionController');

// Public routes for working with occasions 
router.route('/')
    .post(createOccasion)
    .get(getOccasions);

router.route('/:id')
    .get(getOccasionById)
    .put(updateOccasion)
    .delete(deleteOccasion);

module.exports = router;
