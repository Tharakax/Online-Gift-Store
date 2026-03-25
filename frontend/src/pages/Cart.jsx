import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { Trash2, Minus, Plus, ShoppingBag, ArrowRight, ArrowLeft } from 'lucide-react';

/**
 * Cart Component
 * Displays the user's selected items, calculates the subtotal, shipping, and discount, 
 * and provides options to adjust quantity or remove items before proceeding to checkout.
 */
const Cart = () => {
    const { cart, removeFromCart, updateQuantity, getCartTotal } = useContext(CartContext);
    const navigate = useNavigate();

    const subtotal = getCartTotal();

    // Shipping logic: free over $2500, else $350
    const shipping = subtotal > 2500 ? 0 : 350;

    // Discount logic: 5% off if subtotal over $5000
    const discount = subtotal > 5000 ? subtotal * 0.05 : 0;

    // Final total calculation
    const isFreeShipping = subtotal > 2500;
    const finalTotal = subtotal + shipping - discount;

    const handleCheckout = () => {
        navigate('/checkout');
    };

    if (cart.length === 0) {
        return (
            <div className="min-h-[70vh] flex flex-col items-center justify-center p-4">
                <div className="w-24 h-24 bg-rose-50 rounded-full flex items-center justify-center mb-6 text-rose-500">
                    <ShoppingBag size={40} />
                </div>
                <h2 className="text-3xl font-bold text-slate-900 mb-4 tracking-tight">Your cart is empty</h2>
                <p className="text-slate-500 mb-8 max-w-md text-center">
                    Looks like you haven't added anything to your cart yet. Discover our collection of perfect gifts!
                </p>
                <Link
                    to="/store"
                    className="flex items-center gap-2 px-8 py-4 bg-slate-900 text-white rounded-full font-semibold hover:bg-slate-800 hover:shadow-xl hover:shadow-slate-900/20 transition-all active:scale-[0.98]"
                >
                    Start Shopping <ArrowRight size={18} />
                </Link>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="mb-8">
                <Link
                    to="/store"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-full text-sm font-semibold hover:bg-slate-50 hover:border-slate-300 transition-all mb-4 group"
                >
                    <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
                    Back to Store
                </Link>
                <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Shopping Cart</h1>
            </div>

            <div className="flex flex-col lg:flex-row gap-12">
                {/* Cart Items List */}
                <div className="lg:w-2/3">
                    <div className="bg-white rounded-3xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100">
                        {cart.map((item) => (
                            <div key={item._id} className="flex flex-col sm:flex-row items-center gap-6 py-6 border-b border-slate-100 last:border-0">
                                {/* Product Image */}
                                <div className="w-full sm:w-32 h-32 bg-slate-50 rounded-2xl overflow-hidden flex-shrink-0">
                                    <img
                                        src={item.image || (item.images && item.images.length > 0 ? item.images[0] : 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?q=80&w=500&auto=format&fit=crop')}
                                        alt={item.name}
                                        className="w-full h-full object-cover"
                                    />
                                </div>

                                {/* Product Details */}
                                <div className="flex-grow flex flex-col justify-between h-full w-full">
                                    <div className="flex justify-between items-start mb-2">
                                        <div>
                                            <h3 className="text-lg font-bold text-slate-900 line-clamp-1">{item.name}</h3>
                                            <p className="text-sm text-slate-500">{item.category}</p>

                                            {item.deliveryDate && (
                                                <p className="text-sm text-rose-500 mt-1.5 font-semibold bg-rose-50 w-fit px-2 py-0.5 rounded-md">
                                                    Delivery: {item.deliveryDate}
                                                </p>
                                            )}
                                            {item.message && (
                                                <p className="text-sm text-slate-600 italic mt-1 bg-slate-50 p-2 rounded-lg border border-slate-100">
                                                    <span className="font-semibold not-italic text-slate-700 block text-xs uppercase mb-0.5">Special Instructions:</span>
                                                    {item.message}
                                                </p>
                                            )}
                                        </div>
                                        <div className="text-right">
                                            <p className="text-lg font-bold text-rose-500">${(item.price * item.quantity).toFixed(2)}</p>
                                            <p className="text-sm text-slate-400">${item.price.toFixed(2)} each</p>
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex items-center justify-between mt-4">
                                        {/* Quantity Selector */}
                                        <div className="flex items-center bg-slate-50 rounded-xl p-1 border border-slate-100 w-fit">
                                            <button
                                                onClick={() => updateQuantity(item._id, item.quantity - 1)}
                                                disabled={item.quantity <= 1}
                                                className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-500 hover:bg-white hover:shadow-sm hover:text-slate-900 disabled:opacity-50 disabled:hover:bg-transparent transition-all"
                                            >
                                                <Minus size={14} />
                                            </button>
                                            <span className="w-10 text-center font-semibold text-slate-700 text-sm">
                                                {item.quantity}
                                            </span>
                                            <button
                                                onClick={() => updateQuantity(item._id, item.quantity + 1)}
                                                className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-500 hover:bg-white hover:shadow-sm hover:text-slate-900 transition-all"
                                            >
                                                <Plus size={14} />
                                            </button>
                                        </div>

                                        {/* Delete Button */}
                                        <button
                                            onClick={() => removeFromCart(item._id)}
                                            className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                        >
                                            <Trash2 size={16} />
                                            <span className="hidden sm:inline">Remove</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Order Summary Sidebar */}
                <div className="lg:w-1/3">
                    <div className="bg-slate-900 rounded-3xl p-8 sticky top-32 text-white shadow-2xl shadow-slate-900/20">
                        <h2 className="text-xl font-bold mb-6">Order Summary</h2>

                        <div className="space-y-4 mb-6">
                            <div className="flex justify-between items-center text-slate-300">
                                <span>Subtotal ({cart.length} items)</span>
                                <span className="font-medium text-white">Rs. {subtotal.toFixed(2)}</span>
                            </div>

                            {discount > 0 && (
                                <div className="flex justify-between items-center text-emerald-400">
                                    <span>Discount (5% Off Over Rs. 5000)</span>
                                    <span className="font-medium">-Rs. {discount.toFixed(2)}</span>
                                </div>
                            )}

                            <div className="flex justify-between items-center text-slate-300">
                                <span>Shipping</span>
                                {isFreeShipping ? (
                                    <span className="font-medium text-emerald-400">Free</span>
                                ) : (
                                    <span className="font-medium text-white">Rs. {shipping.toFixed(2)}</span>
                                )}
                            </div>
                        </div>

                        <div className="border-t border-slate-700 pt-6 mb-8">
                            <div className="flex justify-between items-center">
                                <span className="text-lg font-bold">Total</span>
                                <span className="text-2xl font-bold text-rose-400">Rs. {finalTotal.toFixed(2)}</span>
                            </div>
                        </div>

                        <button
                            onClick={handleCheckout}
                            className="w-full py-4 bg-rose-500 hover:bg-rose-600 text-white rounded-2xl font-bold text-lg transition-colors flex justify-center items-center gap-2"
                        >
                            Proceed to Checkout <ArrowRight size={20} />
                        </button>

                        <p className="text-center text-slate-400 text-sm mt-6 flex flex-col gap-1">
                            <span>Secure checkout powered by Stripe.</span>
                            <span>Safe & encrypted payments.</span>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Cart;
