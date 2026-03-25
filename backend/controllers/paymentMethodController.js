const paymentMethodService = require('../services/paymentMethodService');

/**
 * Helper to detect card type from card number
 */
const detectCardType = (cardNumber) => {
    const number = cardNumber.replace(/\D/g, '');

    // Visa
    if (/^4[0-9]{12}(?:[0-9]{3})?$/.test(number)) return 'Visa';
    // Mastercard
    if (/^5[1-5][0-9]{14}$/.test(number) || /^2(?:2(?:2[1-9]|[3-9][0-9])|[3-6][0-9][0-9]|7(?:[01][0-9]|20))[0-9]{12}$/.test(number)) return 'Mastercard';
    // American Express
    if (/^3[47][0-9]{13}$/.test(number)) return 'American Express';
    // Discover
    if (/^6(?:011|5[0-9]{2})[0-9]{12}$/.test(number)) return 'Discover';
    // Diners Club
    if (/^3(?:0[0-5]|[68][0-9])[0-9]{11}$/.test(number)) return 'Diners Club';
    // JCB
    if (/^(?:2131|1800|35\d{3})\d{11}$/.test(number)) return 'JCB';

    return 'Unknown';
}

// @desc    Add a new payment method
// @route   POST /api/payment-methods
// @access  Private
const addPaymentMethod = async (req, res) => {
    try {
        const userId = req.user._id;
        const { cardNumber, cardName, expireDate, cvc } = req.body;

        // Auto-detect card type
        const cardType = detectCardType(cardNumber);

        // Save card leaving sensitive details (ideally we would stripe/tokenize this in a real prod app)
        const paymentData = {
            user: userId,
            cardNumber,
            cardName,
            expireDate,
            cvc,
            cardType
        };

        const newPaymentMethod = await paymentMethodService.addPaymentMethod(paymentData);

        res.status(201).json({
            success: true,
            data: newPaymentMethod,
            message: 'Payment method added successfully'
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Get user's payment methods
// @route   GET /api/payment-methods
// @access  Private
const getPaymentMethods = async (req, res) => {
    try {
        const userId = req.user._id;
        const methods = await paymentMethodService.getPaymentMethodsByUser(userId);

        res.json({
            success: true,
            data: methods
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Delete a payment method
// @route   DELETE /api/payment-methods/:id
// @access  Private
const deletePaymentMethod = async (req, res) => {
    try {
        const userId = req.user._id;
        const methodId = req.params.id;

        const deletedMethod = await paymentMethodService.deletePaymentMethod(methodId, userId);

        if (!deletedMethod) {
            return res.status(404).json({ success: false, message: 'Payment method not found or unauthorized' });
        }

        res.json({
            success: true,
            message: 'Payment method deleted successfully'
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
}

// @desc    Update a payment method
// @route   PUT /api/payment-methods/:id
// @access  Private
const updatePaymentMethod = async (req, res) => {
    try {
        const userId = req.user._id;
        const methodId = req.params.id;
        const { cardNumber, cardName, expireDate, cvc } = req.body;

        const cardType = detectCardType(cardNumber);

        const paymentData = {
            cardNumber,
            cardName,
            expireDate,
            cvc,
            cardType
        };

        const updatedMethod = await paymentMethodService.updatePaymentMethod(methodId, userId, paymentData);

        if (!updatedMethod) {
            return res.status(404).json({ success: false, message: 'Payment method not found or unauthorized' });
        }

        res.json({
            success: true,
            data: updatedMethod,
            message: 'Payment method updated successfully'
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    addPaymentMethod,
    getPaymentMethods,
    deletePaymentMethod,
    updatePaymentMethod
};
