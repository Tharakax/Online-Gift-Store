import { useState, useContext, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import axios from 'axios';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import Topbar from '../components/Topbar';
import { CreditCard, Truck, MapPin, Package, CheckCircle2 } from 'lucide-react';

/**
 * Renders the checkout details page where users provide shipping and payment information.
 * Handles the logic for form state, validation, and placing the order.
 * @returns {JSX.Element} The Order Details component.
 */
const OrderDetails = () => {
    const navigate = useNavigate();
    const { cart, getCartTotal, clearCart } = useContext(CartContext);
    const { user, loading } = useContext(AuthContext);

    const [isSubmitting, setIsSubmitting] = useState(false);
    const orderPlacedRef = useRef(false);

    // Address State
    const [shippingAddress, setShippingAddress] = useState({
        address: '',
        city: '',
        postalCode: '',
        country: 'Sri Lanka'
    });

    // Payment State
    const [paymentMethodType, setPaymentMethodType] = useState('Credit Card');
    const [savedCards, setSavedCards] = useState([]);
    const [selectedCardId, setSelectedCardId] = useState('');
    const [newCardDetails, setNewCardDetails] = useState({
        cardNumber: '',
        cardName: '',
        expireDate: '',
        cvc: ''
    });

    const [errors, setErrors] = useState({});

    /**
     * Handles changes for input fields in both address and payment sections.
     * Applies formatting rules such as grouping card number digits and adding slashes to expiry dates.
     * @param {React.ChangeEvent<HTMLInputElement>} e - The input change event.
     * @param {string} section - The section of the form being updated ('address' or 'payment').
     */
    const handleInputChange = (e, section) => {
        const { name, value } = e.target;
        let formattedValue = value;

        if (section === 'address') {
            if (name === 'postalCode') {
                formattedValue = value.replace(/\D/g, '').slice(0, 10);
            }
            setShippingAddress(prev => ({ ...prev, [name]: formattedValue }));
        }

        if (section === 'payment') {
            if (name === 'cardNumber') {
                const raw = value.replace(/\D/g, '');
                formattedValue = raw.match(/.{1,4}/g)?.join(' ') || raw;
                if (formattedValue.length > 19) return;
            }
            if (name === 'cardName') {
                formattedValue = value.replace(/[^a-zA-Z\s]/g, '').toUpperCase();
            }
            if (name === 'expireDate') {
                const raw = value.replace(/\D/g, '');
                if (raw.length > 4) return;
                if (raw.length >= 3) {
                    formattedValue = `${raw.slice(0, 2)}/${raw.slice(2, 4)}`;
                } else {
                    formattedValue = raw;
                }
            }
            if (name === 'cvc') {
                formattedValue = value.replace(/\D/g, '').slice(0, 4);
            }
            setNewCardDetails(prev => ({ ...prev, [name]: formattedValue }));
        }

        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: null }));
        }
    };

    /**
     * Validates the shipping address and payment details provided by the user.
     * Sets error messages for any invalid fields.
     * @returns {boolean} True if the form is valid, false otherwise.
     */
    const validateForm = () => {
        const newErrors = {};

        if (!shippingAddress.address.trim()) newErrors.address = "Street Address is required";
        if (!shippingAddress.city.trim()) newErrors.city = "City is required";
        if (shippingAddress.postalCode.length < 4) newErrors.postalCode = "Valid Postal Code required";

        if (paymentMethodType === 'Credit Card') {
            const rawCard = newCardDetails.cardNumber.replace(/\s/g, '');
            if (rawCard.length < 15 || rawCard.length > 16) newErrors.cardNumber = "Valid 16-digit Card Number required";
            if (!newCardDetails.cardName.trim()) newErrors.cardName = "Name on card is required";

            const expMatch = newCardDetails.expireDate.match(/^(0[1-9]|1[0-2])\/?([0-9]{2})$/);
            if (!expMatch) {
                newErrors.expireDate = "Valid MM/YY required";
            } else {
                const month = parseInt(expMatch[1]);
                const year = parseInt(`20${expMatch[2]}`);
                const now = new Date();
                if (year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1)) {
                    newErrors.expireDate = "Card has expired";
                }
            }
            if (newCardDetails.cvc.length < 3) newErrors.cvc = "Valid CVC required";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    useEffect(() => {
        if (loading) return; // Wait for auth provider to mount

        if (!user) {
            toast.error("Please log in to checkout!");
            navigate('/login');
            return;
        }
        if (cart.length === 0 && !orderPlacedRef.current) {
            navigate('/cart');
            return;
        }

        // Fetch User's saved payment methods
        /**
         * Fetches the saved payment methods for the authenticated user from the backend.
         * Sets the saved cards in the component state if successful.
         */
        const fetchPaymentMethods = async () => {
            try {
                const { data } = await axios.get('/api/payment-methods', {
                    headers: { Authorization: `Bearer ${user.token}` }
                });
                if (data.success && data.data.length > 0) {
                    setSavedCards(data.data);
                    setSelectedCardId(data.data[0]._id);
                }
            } catch (error) {
                console.error("Could not fetch user cards");
            }
        };

        fetchPaymentMethods();
    }, [user, loading, navigate, cart.length]);

    // Financial calculations mirror logic in Cart.jsx
    const subtotal = getCartTotal();
    const shippingPrice = subtotal > 2500 ? 0 : 350;
    const discountPrice = subtotal > 5000 ? subtotal * 0.05 : 0;
    const taxPrice = 0; // Configured at 0 for now
    const totalPrice = subtotal + shippingPrice - discountPrice + taxPrice;

    /**
     * Handles the submission of the order.
     * Validates the form, constructs the order payload, and sends a POST request to the backend.
     * Redirects to the order success page upon successful order placement.
     * @param {React.FormEvent} e - The form submission event.
     */
    const handlePlaceOrder = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            toast.error("Please fix the errors in the form before proceeding");
            return;
        }

        setIsSubmitting(true);

        try {
            // Strip out react specifics from cart arrays before dispatch to backend schema 
            const orderItemsPayload = cart.map(item => ({
                name: item.name,
                price: item.price,
                quantity: item.quantity,
                image: item.image || (item.images ? item.images[0] : ''),
                category: Array.isArray(item.category) ? item.category.join(', ') : (typeof item.category === 'string' ? item.category : String(item.category || '')),
                deliveryDate: item.deliveryDate || '',
                message: item.message || ''
            }));

            const payload = {
                orderItems: orderItemsPayload,
                shippingAddress,
                paymentMethodType: paymentMethodType === 'Saved Card' ? 'Credit Card' : paymentMethodType,
                taxPrice,
                shippingPrice,
                discountPrice,
                totalPrice,
            };

            const { data } = await axios.post('/api/orders', payload, {
                headers: { Authorization: `Bearer ${user.token}` }
            });

            if (data.success) {
                orderPlacedRef.current = true;
                toast.success('Order Placed Successfully! 🎉');
                clearCart();
                // Redirect to receipt page with order data attached
                navigate('/order-success', { state: { order: data.data } });
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to place order.");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
                <Topbar />
                <div className="flex-grow flex items-center justify-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-500"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
            <Topbar />

            <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900 mb-2">Checkout Details</h1>
                    <p className="text-slate-500">Provide your shipping address and payment preferences to finalize the order.</p>
                </div>

                <div className="flex flex-col lg:flex-row gap-10">
                    <div className="lg:w-2/3 space-y-8">
                        {/* Shipping Address Section */}
                        <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
                            <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                                <MapPin className="text-rose-500" /> Shipping Address
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">Street Address</label>
                                    <input
                                        type="text"
                                        name="address"
                                        required
                                        value={shippingAddress.address}
                                        onChange={(e) => handleInputChange(e, 'address')}
                                        className={`w-full px-4 py-3 rounded-xl border ${errors.address ? 'border-red-300 focus:ring-red-500' : 'border-slate-200 focus:ring-rose-500'} focus:outline-none focus:ring-2 focus:ring-opacity-20 bg-slate-50`}
                                        placeholder="123 Example Street, Apt 4B"
                                    />
                                    {errors.address && <p className="text-red-500 text-xs mt-1.5 ml-1">{errors.address}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">City</label>
                                    <input
                                        type="text"
                                        name="city"
                                        required
                                        value={shippingAddress.city}
                                        onChange={(e) => handleInputChange(e, 'address')}
                                        className={`w-full px-4 py-3 rounded-xl border ${errors.city ? 'border-red-300 focus:ring-red-500' : 'border-slate-200 focus:ring-rose-500'} focus:outline-none focus:ring-2 focus:ring-opacity-20 bg-slate-50`}
                                        placeholder="Colombo"
                                    />
                                    {errors.city && <p className="text-red-500 text-xs mt-1.5 ml-1">{errors.city}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">Postal Code</label>
                                    <input
                                        type="text"
                                        name="postalCode"
                                        required
                                        value={shippingAddress.postalCode}
                                        onChange={(e) => handleInputChange(e, 'address')}
                                        className={`w-full px-4 py-3 rounded-xl border ${errors.postalCode ? 'border-red-300 focus:ring-red-500' : 'border-slate-200 focus:ring-rose-500'} focus:outline-none focus:ring-2 focus:ring-opacity-20 bg-slate-50`}
                                        placeholder="00100"
                                    />
                                    {errors.postalCode && <p className="text-red-500 text-xs mt-1.5 ml-1">{errors.postalCode}</p>}
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">Country</label>
                                    <input
                                        type="text"
                                        disabled
                                        value={shippingAddress.country}
                                        className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-100 text-slate-500 cursor-not-allowed"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Payment Method Section */}
                        <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
                            <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                                <CreditCard className="text-blue-500" /> Payment Details
                            </h2>

                            <div className="space-y-4">
                                {/* Cash On Delivery Option */}
                                <label onClick={() => setPaymentMethodType('Cash on Delivery')} className={`flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer transition-colors ${paymentMethodType === 'Cash on Delivery' ? 'border-blue-500 bg-blue-50/50' : 'border-slate-100 bg-white hover:border-slate-200'}`}>
                                    <div className="flex items-center gap-3">
                                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${paymentMethodType === 'Cash on Delivery' ? 'border-blue-500' : 'border-slate-300'}`}>
                                            {paymentMethodType === 'Cash on Delivery' && <div className="w-2.5 h-2.5 bg-blue-500 rounded-full"></div>}
                                        </div>
                                        <span className="font-semibold text-slate-800">Cash on Delivery</span>
                                    </div>
                                    <Truck className="text-slate-400" size={20} />
                                </label>

                                {/* Generic New Credit/Debit Card Option for UI stubbing */}
                                <label onClick={() => setPaymentMethodType('Credit Card')} className={`flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer transition-colors ${paymentMethodType === 'Credit Card' ? 'border-blue-500 bg-blue-50/50' : 'border-slate-100 bg-white hover:border-slate-200'}`}>
                                    <div className="flex items-center gap-3">
                                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${paymentMethodType === 'Credit Card' ? 'border-blue-500' : 'border-slate-300'}`}>
                                            {paymentMethodType === 'Credit Card' && <div className="w-2.5 h-2.5 bg-blue-500 rounded-full"></div>}
                                        </div>
                                        <span className="font-semibold text-slate-800">New Credit / Debit Card</span>
                                    </div>
                                    <CreditCard className="text-slate-400" size={20} />
                                </label>

                                {paymentMethodType === 'Credit Card' && (
                                    <div className="mt-3 p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-4">
                                        <div>
                                            <label className="block text-xs font-semibold text-slate-600 mb-1 uppercase">Card Number</label>
                                            <input
                                                type="text"
                                                name="cardNumber"
                                                className={`w-full p-2.5 bg-white border ${errors.cardNumber ? 'border-red-300 focus:ring-red-500' : 'border-slate-200 focus:ring-blue-500'} rounded-lg focus:outline-none focus:ring-2 focus:ring-opacity-20 font-mono text-sm`}
                                                placeholder="0000 0000 0000 0000"
                                                value={newCardDetails.cardNumber}
                                                onChange={(e) => handleInputChange(e, 'payment')}
                                            />
                                            {errors.cardNumber && <p className="text-red-500 text-xs mt-1">{errors.cardNumber}</p>}
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold text-slate-600 mb-1 uppercase">Name on Card</label>
                                            <input
                                                type="text"
                                                name="cardName"
                                                className={`w-full p-2.5 bg-white border ${errors.cardName ? 'border-red-300 focus:ring-red-500' : 'border-slate-200 focus:ring-blue-500'} rounded-lg focus:outline-none focus:ring-2 focus:ring-opacity-20 text-sm uppercase`}
                                                placeholder="JOHN DOE"
                                                value={newCardDetails.cardName}
                                                onChange={(e) => handleInputChange(e, 'payment')}
                                            />
                                            {errors.cardName && <p className="text-red-500 text-xs mt-1">{errors.cardName}</p>}
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-xs font-semibold text-slate-600 mb-1 uppercase">Expiry</label>
                                                <input
                                                    type="text"
                                                    name="expireDate"
                                                    className={`w-full p-2.5 bg-white border ${errors.expireDate ? 'border-red-300 focus:ring-red-500' : 'border-slate-200 focus:ring-blue-500'} rounded-lg focus:outline-none focus:ring-2 focus:ring-opacity-20 font-mono text-sm`}
                                                    placeholder="12/26"
                                                    value={newCardDetails.expireDate}
                                                    onChange={(e) => handleInputChange(e, 'payment')}
                                                />
                                                {errors.expireDate && <p className="text-red-500 text-xs mt-1">{errors.expireDate}</p>}
                                            </div>
                                            <div>
                                                <label className="block text-xs font-semibold text-slate-600 mb-1 uppercase">CVC</label>
                                                <input
                                                    type="password"
                                                    name="cvc"
                                                    className={`w-full p-2.5 bg-white border ${errors.cvc ? 'border-red-300 focus:ring-red-500' : 'border-slate-200 focus:ring-blue-500'} rounded-lg focus:outline-none focus:ring-2 focus:ring-opacity-20 font-mono text-sm tracking-widest`}
                                                    placeholder="•••"
                                                    value={newCardDetails.cvc}
                                                    onChange={(e) => handleInputChange(e, 'payment')}
                                                />
                                                {errors.cvc && <p className="text-red-500 text-xs mt-1">{errors.cvc}</p>}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Use a saved card from user profile */}
                                {savedCards.length > 0 && (
                                    <div className="mt-4 pt-4 border-t border-slate-100">
                                        <p className="text-sm font-semibold text-slate-500 mb-3 uppercase tracking-wider">Or Use Saved Card</p>
                                        <label onClick={() => setPaymentMethodType('Saved Card')} className={`flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer transition-colors ${paymentMethodType === 'Saved Card' ? 'border-emerald-500 bg-emerald-50/30' : 'border-slate-100 bg-white hover:border-slate-200'}`}>
                                            <div className="flex items-center gap-3">
                                                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${paymentMethodType === 'Saved Card' ? 'border-emerald-500' : 'border-slate-300'}`}>
                                                    {paymentMethodType === 'Saved Card' && <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full"></div>}
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="font-semibold text-slate-800">Saved Cards Vault</span>
                                                    <span className="text-xs text-slate-500">{savedCards.length} secure payment methods found</span>
                                                </div>
                                            </div>
                                            <CheckCircle2 className="text-emerald-500" size={20} />
                                        </label>

                                        {paymentMethodType === 'Saved Card' && (
                                            <div className="mt-3 ml-8 p-4 bg-slate-50 rounded-xl border border-slate-200">
                                                <select
                                                    value={selectedCardId}
                                                    onChange={(e) => setSelectedCardId(e.target.value)}
                                                    className="w-full p-2 bg-white border border-slate-200 rounded-lg focus:outline-none"
                                                >
                                                    {savedCards.map(card => (
                                                        <option key={card._id} value={card._id}>
                                                            {card.cardType} **** **** **** {card.cardNumber.slice(-4)}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Order Summary Form Side */}
                    <div className="lg:w-1/3">
                        <div className="bg-slate-900 rounded-3xl p-8 sticky top-30 text-white shadow-xl shadow-slate-900/10">
                            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                                <Package className="text-rose-400" /> Order Summary
                            </h2>

                            {/* Line items preview */}
                            <div className="space-y-3 mb-6 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                                {cart.map(item => (
                                    <div key={item._id} className="flex justify-between text-sm">
                                        <span className="text-slate-300 line-clamp-1 w-2/3">{item.quantity}x {item.name}</span>
                                        <span className="font-medium text-white text-right">Rs. {(item.price * item.quantity).toFixed(2)}</span>
                                    </div>
                                ))}
                            </div>

                            <hr className="border-slate-700 mb-6" />

                            <div className="space-y-4 mb-6">
                                <div className="flex justify-between items-center text-slate-300 text-sm">
                                    <span>Subtotal</span>
                                    <span className="font-medium text-white">Rs. {subtotal.toFixed(2)}</span>
                                </div>

                                {discountPrice > 0 && (
                                    <div className="flex justify-between items-center text-emerald-400 text-sm">
                                        <span>Discount (5%)</span>
                                        <span className="font-medium">- Rs. {discountPrice.toFixed(2)}</span>
                                    </div>
                                )}

                                <div className="flex justify-between items-center text-slate-300 text-sm">
                                    <span>Shipping</span>
                                    {shippingPrice === 0 ? (
                                        <span className="font-medium text-emerald-400">Free</span>
                                    ) : (
                                        <span className="font-medium text-white">Rs. {shippingPrice.toFixed(2)}</span>
                                    )}
                                </div>
                                <div className="flex justify-between items-center text-slate-300 text-sm">
                                    <span>Tax</span>
                                    <span className="font-medium text-white">Rs. {taxPrice.toFixed(2)}</span>
                                </div>
                            </div>

                            <div className="border-t border-slate-700 pt-6 mb-8 text-lg">
                                <div className="flex justify-between items-center">
                                    <span className="font-bold text-slate-200">Total</span>
                                    <span className="text-2xl font-bold text-rose-400">Rs. {totalPrice.toFixed(2)}</span>
                                </div>
                            </div>

                            <button
                                onClick={handlePlaceOrder}
                                disabled={isSubmitting}
                                className="w-full py-4 bg-rose-500 hover:bg-rose-600 disabled:bg-slate-700 disabled:text-slate-400 text-white rounded-2xl font-bold text-lg transition-colors flex justify-center items-center shadow-lg shadow-rose-500/25 active:scale-95"
                            >
                                {isSubmitting ? 'Processing...' : 'Place Order'}
                            </button>
                        </div>
                    </div>

                </div>
            </main>
        </div>
    );
};

export default OrderDetails;
