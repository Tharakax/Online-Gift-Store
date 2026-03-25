const User = require('../models/userModel');

// Create a new user in the database
const createUser = async (userData) => {
    const user = new User(userData);
    return await user.save();
};

// Update a user's password after verifying their current password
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

// Retrieve a user by their email address
const getUserByEmail = async (email) => {
    return await User.findOne({ email });
};

// Retrieve a user by their ID, excluding the password field
const getUserById = async (id) => {
    return await User.findById(id).select('-password');
};

// Add a new address to a user's profile
const addUserAddress = async (userId, addressData) => {
    const user = await User.findById(userId);
    if (!user) throw new Error('User not found');

    // Add the new address to the array
    user.addresses.push(addressData);
    await user.save();

    // Return the newly added address (which is the last one in the array)
    return user.addresses[user.addresses.length - 1];
};

// Retrieve all users from the system, excluding passwords
const getAllUsers = async () => {
    return await User.find({}).select('-password');
};

// Update an existing user's profile details
const updateUser = async (id, updateData) => {
    return await User.findByIdAndUpdate(id, updateData, {
        new: true,
        runValidators: true
    }).select('-password');
};

// Delete a user account from the system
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
