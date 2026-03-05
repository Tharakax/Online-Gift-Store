const occasionService = require('../services/occasionService');

// @desc    Create a new occasion
// @route   POST /api/occasions
// @access  Public (or semi-private if needed later)
const createOccasion = async (req, res) => {
    try {
        const occasion = await occasionService.createOccasion(req.body);
        res.status(201).json({ success: true, data: occasion });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

// @desc    Get all occasions
// @route   GET /api/occasions
// @access  Public
const getOccasions = async (req, res) => {
    try {
        const occasions = await occasionService.getAllOccasions();
        res.status(200).json({ success: true, data: occasions });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Get an occasion by ID
// @route   GET /api/occasions/:id
// @access  Public
const getOccasionById = async (req, res) => {
    try {
        const occasion = await occasionService.getOccasionById(req.params.id);
        if (!occasion) {
            return res.status(404).json({ success: false, message: 'Occasion not found' });
        }
        res.status(200).json({ success: true, data: occasion });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Update an occasion
// @route   PUT /api/occasions/:id
// @access  Public (or protected)
const updateOccasion = async (req, res) => {
    try {
        const occasion = await occasionService.updateOccasion(req.params.id, req.body);
        if (!occasion) {
            return res.status(404).json({ success: false, message: 'Occasion not found' });
        }
        res.status(200).json({ success: true, data: occasion });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

// @desc    Delete an occasion
// @route   DELETE /api/occasions/:id
// @access  Public (or protected)
const deleteOccasion = async (req, res) => {
    try {
        const occasion = await occasionService.deleteOccasion(req.params.id);
        if (!occasion) {
            return res.status(404).json({ success: false, message: 'Occasion not found' });
        }
        res.status(200).json({ success: true, message: 'Occasion deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    createOccasion,
    getOccasions,
    getOccasionById,
    updateOccasion,
    deleteOccasion
};
