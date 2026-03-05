const User = require('../models/userModel');

const createUser = async (userData) => {
    const user = new User(userData);
    return await user.save();
};

const updatePassword = async (userId, oldPassword, newPassword) => {
    const user = await User.findById(userId);
    if (!user) throw new Error('User not found');

    // Check old password
    if (!(await user.matchPassword(oldPassword))) {
        throw new Error('Invalid current password');
    }

    user.password = newPassword;
    await user.save();
    return true;
};

const getUserByEmail = async (email) => {
    return await User.findOne({ email });
};

const getUserById = async (id) => {
    return await User.findById(id).select('-password');
};

const addUserAddress = async (userId, addressData) => {
    const user = await User.findById(userId);
    if (!user) throw new Error('User not found');

    // Add the new address to the array
    user.addresses.push(addressData);
    await user.save();

    // Return the newly added address (which is the last one in the array)
    return user.addresses[user.addresses.length - 1];
};

const getAllUsers = async () => {
    return await User.find({}).select('-password');
};

const updateUser = async (id, updateData) => {
    return await User.findByIdAndUpdate(id, updateData, {
        new: true,
        runValidators: true
    }).select('-password');
};

const deleteUser = async (id) => {
    const user = await User.findById(id);
    if (!user) throw new Error('User not found');
    await user.deleteOne();
    return true;
};

module.exports = {
    createUser,
    updatePassword,
    getUserByEmail,
    getUserById,
    addUserAddress,
    getAllUsers,
    updateUser,
    deleteUser
};
