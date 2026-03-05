const Occasion = require('../models/occasionModel');

const createOccasion = async (occasionData) => {
    const occasion = new Occasion(occasionData);
    return await occasion.save();
};

const getAllOccasions = async () => {
    return await Occasion.find({});
};

const getOccasionById = async (id) => {
    return await Occasion.findById(id);
};

const updateOccasion = async (id, occasionData) => {
    return await Occasion.findByIdAndUpdate(id, occasionData, { new: true, runValidators: true });
};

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
