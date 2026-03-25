const Occasion = require('../models/occasionModel');

// Create a new occasion in the database
const createOccasion = async (occasionData) => {
    const occasion = new Occasion(occasionData);
    return await occasion.save();
};

// Retrieve all occasions from the database
const getAllOccasions = async () => {
    return await Occasion.find({});
};

// Retrieve a specific occasion by its ID
const getOccasionById = async (id) => {
    return await Occasion.findById(id);
};

// Update an existing occasion by its ID
const updateOccasion = async (id, occasionData) => {
    return await Occasion.findByIdAndUpdate(id, occasionData, { new: true, runValidators: true });
};

// Delete an occasion by its ID
const deleteOccasion = async (id) => {
    return await Occasion.findByIdAndDelete(id);
};

module.exports = {
    createOccasion,
    getAllOccasions,
    getOccasionById,
    updateOccasion,
    deleteOccasion
};
