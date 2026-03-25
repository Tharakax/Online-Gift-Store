import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { CreditCard, Plus, X, Edit2, Trash2, AlertCircle } from 'lucide-react';
import axios from 'axios';
import { toast } from 'react-hot-toast';

// Component for users to manage their saved payment methods
const UserPayments = () => {
    const { user } = useContext(AuthContext);
    const [paymentMethods, setPaymentMethods] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);
    const [currentEditId, setCurrentEditId] = useState(null);

    const [formData, setFormData] = useState({
        cardNumber: '',
        cardName: '',
        expireDate: '',
        cvc: ''
    });

    const [errors, setErrors] = useState({});

    // Fetch user payment methods on component mount
    useEffect(() => {
        if (user) {
            fetchPaymentMethods();
        }
    }, [user]);

    // Retrieve the user's saved payment methods from the backend
    const fetchPaymentMethods = async () => {
        try {
            const { data } = await axios.get('/api/payment-methods', {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setPaymentMethods(data.data);
            setIsLoading(false);
        } catch (error) {
            toast.error("Failed to load payment methods");
            setIsLoading(false);
        }
    };

    // Format card details in real time as the user types
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        let formattedValue = value;

        // Real-time formatting
        if (name === 'cardNumber') {
            const raw = value.replace(/\D/g, '');
            formattedValue = raw.match(/.{1,4}/g)?.join(' ') || raw;
            if (formattedValue.length > 19) return; // 16 digits + 3 spaces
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

        setFormData(prev => ({ ...prev, [name]: formattedValue }));

        // Clear specific error on change
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: null }));
        }
    };

    // Validate the payment form before submission
    const validateForm = () => {
        const newErrors = {};

        const rawCard = formData.cardNumber.replace(/\s/g, '');
        if (rawCard.length < 15 || rawCard.length > 16) {
            newErrors.cardNumber = "Card number must be 15-16 digits.";
        }

        if (!formData.cardName.trim()) {
            newErrors.cardName = "Name on card is required.";
        }

        const expMatch = formData.expireDate.match(/^(0[1-9]|1[0-2])\/?([0-9]{2})$/);
        if (!expMatch) {
            newErrors.expireDate = "Invalid expiry (MM/YY).";
        } else {
            // Optional: check if expired
            const month = parseInt(expMatch[1]);
            const year = parseInt(`20${expMatch[2]}`);
            const now = new Date();
            if (year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1)) {
                newErrors.expireDate = "Card has expired.";
            }
        }

        if (formData.cvc.length < 3 || formData.cvc.length > 4) {
            newErrors.cvc = "Invalid CVC (3-4 digits).";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Submit the new or edited payment method to the backend
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) return;

        try {
            const payload = {
                cardNumber: formData.cardNumber.replace(/\s/g, ''),
                cardName: formData.cardName.trim(),
                expireDate: formData.expireDate,
                cvc: formData.cvc
            };

            const config = {
                headers: { Authorization: `Bearer ${user.token}` }
            };

            let response;
            if (isEditMode) {
                response = await axios.put(`/api/payment-methods/${currentEditId}`, payload, config);
                toast.success("Payment method updated!");
            } else {
                response = await axios.post('/api/payment-methods', payload, config);
                toast.success("Payment method added!");
            }

            if (response.data.success) {
                await fetchPaymentMethods();
                closeModal();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Something went wrong.");
        }
    };

    // Delete a saved payment method
    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this payment method?")) return;

        try {
            await axios.delete(`/api/payment-methods/${id}`, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            toast.success("Payment method deleted");
            fetchPaymentMethods();
        } catch (error) {
            toast.error("Failed to delete payment method");
        }
    };

    const openModal = (method = null) => {
        if (method) {
            setIsEditMode(true);
            setCurrentEditId(method._id);
            setFormData({
                cardNumber: method.cardNumber.match(/.{1,4}/g)?.join(' ') || method.cardNumber,
                cardName: method.cardName,
                expireDate: method.expireDate,
                cvc: method.cvc
            });
        } else {
            setIsEditMode(false);
            setCurrentEditId(null);
            setFormData({ cardNumber: '', cardName: '', expireDate: '', cvc: '' });
        }
        setErrors({});
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setFormData({ cardNumber: '', cardName: '', expireDate: '', cvc: '' });
        setErrors({});
    };

    const getCardIconColor = (type) => {
        switch (type) {
            case 'Visa': return 'text-blue-500';
            case 'Mastercard': return 'text-orange-500';
            case 'American Express': return 'text-sky-400';
            case 'Discover': return 'text-orange-400';
            default: return 'text-slate-400';
        }
    };

    return (
        <div className="bg-white rounded-3xl p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 h-full">
            <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                    <CreditCard className="text-rose-500" size={24} />
                    Payment Methods
                </h3>
                <button
                    onClick={() => openModal()}
                    className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-xl text-sm font-semibold hover:bg-slate-800 transition-colors shadow-lg shadow-slate-900/20"
                >
                    <Plus size={16} /> Add New
                </button>
            </div>

            {isLoading ? (
                <div className="py-20 flex justify-center">
                    <div className="w-8 h-8 border-4 border-rose-500 border-t-transparent flex rounded-full animate-spin"></div>
                </div>
            ) : paymentMethods.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                    <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-4 text-slate-400">
                        <CreditCard size={32} />
                    </div>
                    <h4 className="text-lg font-bold text-slate-900 mb-2">No payment methods saved</h4>
                    <p className="text-slate-500 max-w-sm">Add a payment method for faster checkout on your future orders.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {paymentMethods.map(method => (
                        <div key={method._id} className="border border-slate-200 rounded-2xl p-5 hover:border-slate-300 transition-colors bg-white relative group">
                            <div className="flex justify-between items-start mb-4">
                                <div className="flex items-center gap-3">
                                    <div className={`p-2 rounded-lg bg-slate-50 ${getCardIconColor(method.cardType)}`}>
                                        <CreditCard size={24} />
                                    </div>
                                    <div>
                                        <p className="font-bold text-slate-900">{method.cardType}</p>
                                        <p className="text-sm font-medium text-slate-500">Ending in {method.cardNumber.slice(-4)}</p>
                                    </div>
                                </div>
                                <div className="flex opacity-0 group-hover:opacity-100 transition-opacity gap-2">
                                    <button onClick={() => openModal(method)} className="p-1.5 text-slate-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg">
                                        <Edit2 size={16} />
                                    </button>
                                    <button onClick={() => handleDelete(method._id)} className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg">
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>
                            <div className="flex justify-between items-end mt-4">
                                <div className="text-sm">
                                    <p className="text-slate-400 font-medium mb-0.5">Name on Card</p>
                                    <p className="font-semibold text-slate-700">{method.cardName}</p>
                                </div>
                                <div className="text-sm text-right">
                                    <p className="text-slate-400 font-medium mb-0.5">Expires</p>
                                    <p className="font-semibold text-slate-700">{method.expireDate}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Payment Method Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
                    <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                            <h3 className="text-xl font-bold flex items-center gap-2 text-slate-800">
                                <CreditCard className="text-rose-500" />
                                {isEditMode ? 'Edit Payment Method' : 'Add Payment Method'}
                            </h3>
                            <button onClick={closeModal} className="text-slate-400 hover:text-rose-500 transition-colors bg-slate-50 hover:bg-rose-50 p-2 rounded-xl">
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-slate-600 mb-1.5 ml-1">Card Number</label>
                                <input
                                    type="text"
                                    name="cardNumber"
                                    value={formData.cardNumber}
                                    onChange={handleInputChange}
                                    className={`w-full px-4 py-3 rounded-xl border ${errors.cardNumber ? 'border-red-300 focus:ring-red-500' : 'border-slate-200 focus:ring-rose-500'} focus:outline-none focus:ring-2 focus:border-transparent bg-slate-50 transition-all font-mono`}
                                    placeholder="0000 0000 0000 0000"
                                />
                                {errors.cardNumber && <p className="text-red-500 text-xs mt-1.5 ml-1 flex items-center gap-1"><AlertCircle size={12} /> {errors.cardNumber}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-600 mb-1.5 ml-1">Name on Card</label>
                                <input
                                    type="text"
                                    name="cardName"
                                    value={formData.cardName}
                                    onChange={handleInputChange}
                                    className={`w-full px-4 py-3 rounded-xl border ${errors.cardName ? 'border-red-300 focus:ring-red-500' : 'border-slate-200 focus:ring-rose-500'} focus:outline-none focus:ring-2 focus:border-transparent bg-slate-50 transition-all uppercase`}
                                    placeholder="JHON DOE"
                                />
                                {errors.cardName && <p className="text-red-500 text-xs mt-1.5 ml-1 flex items-center gap-1"><AlertCircle size={12} /> {errors.cardName}</p>}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-slate-600 mb-1.5 ml-1">Expiry Date</label>
                                    <input
                                        type="text"
                                        name="expireDate"
                                        value={formData.expireDate}
                                        onChange={handleInputChange}
                                        className={`w-full px-4 py-3 rounded-xl border ${errors.expireDate ? 'border-red-300 focus:ring-red-500' : 'border-slate-200 focus:ring-rose-500'} focus:outline-none focus:ring-2 focus:border-transparent bg-slate-50 transition-all font-mono`}
                                        placeholder="MM/YY"
                                    />
                                    {errors.expireDate && <p className="text-red-500 text-xs mt-1.5 ml-1 flex items-center gap-1"><AlertCircle size={12} /> {errors.expireDate}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-600 mb-1.5 ml-1">CVC / CVV</label>
                                    <input
                                        type="password"
                                        name="cvc"
                                        value={formData.cvc}
                                        onChange={handleInputChange}
                                        className={`w-full px-4 py-3 rounded-xl border ${errors.cvc ? 'border-red-300 focus:ring-red-500' : 'border-slate-200 focus:ring-rose-500'} focus:outline-none focus:ring-2 focus:border-transparent bg-slate-50 transition-all font-mono tracking-widest`}
                                        placeholder="•••"
                                    />
                                    {errors.cvc && <p className="text-red-500 text-xs mt-1.5 ml-1 flex items-center gap-1"><AlertCircle size={12} /> {errors.cvc}</p>}
                                </div>
                            </div>

                            <div className="pt-4 mt-6 border-t border-slate-100 flex justify-end gap-3">
                                <button type="button" onClick={closeModal} className="px-6 py-2.5 rounded-xl font-semibold text-slate-600 hover:bg-slate-100 transition-colors">
                                    Cancel
                                </button>
                                <button type="submit" className="px-6 py-2.5 rounded-xl font-semibold text-white bg-slate-900 hover:bg-rose-500 transition-colors shadow-lg shadow-slate-900/20 hover:shadow-rose-500/20">
                                    {isEditMode ? 'Save Changes' : 'Save Card'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserPayments;
