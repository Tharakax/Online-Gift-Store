const PaymentMethod = require("../models/paymentMethodModel");

const addPaymentMethod = async (paymentData) => {
    const paymentMethod = new PaymentMethod(paymentData);
    return await paymentMethod.save();
};

const getPaymentMethodsByUser = async (userId) => {
    return await PaymentMethod.find({ user: userId }).sort({ createdAt: -1 });
};

const deletePaymentMethod = async (methodId, userId) => {
    // Ensure the method belongs to the user requesting deletion
    return await PaymentMethod.findOneAndDelete({ _id: methodId, user: userId });
};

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
