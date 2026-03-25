const PaymentMethod = require("../models/paymentMethodModel");

// Save a new payment method for a user
const addPaymentMethod = async (paymentData) => {
    const paymentMethod = new PaymentMethod(paymentData);
    return await paymentMethod.save();
};

// Retrieve all payment methods associated with a given user
const getPaymentMethodsByUser = async (userId) => {
    return await PaymentMethod.find({ user: userId }).sort({ createdAt: -1 });
};

// Delete a specific payment method belonging to a user
const deletePaymentMethod = async (methodId, userId) => {
    // Ensure the method belongs to the user requesting deletion
    return await PaymentMethod.findOneAndDelete({ _id: methodId, user: userId });
};

// Update details of an existing payment method for a user
const updatePaymentMethod = async (methodId, userId, paymentData) => {
    return await PaymentMethod.findOneAndUpdate(
        { _id: methodId, user: userId },
        paymentData,
        { new: true, runValidators: true }
    );
};

module.exports = {
    addPaymentMethod,
    getPaymentMethodsByUser,
    deletePaymentMethod,
    updatePaymentMethod
};
