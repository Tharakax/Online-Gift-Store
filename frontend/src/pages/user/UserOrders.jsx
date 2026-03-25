import React, { useState, useEffect, useContext, useRef } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { jsPDF } from 'jspdf';
import * as htmlToImage from 'html-to-image';
import { Package, Search, Calendar, DollarSign, Download, CreditCard, CheckCircle, Clock, Truck, ChevronRight, Star, XCircle } from 'lucide-react';
import { AuthContext } from '../../context/AuthContext';
import logo from '../../assets/HappyMomentsicon.png';

/**
 * ReviewModal Component
 * A modal that allows users to submit a rating and text review for a specific purchased item.
 */
const ReviewModal = ({ item, orderId, onClose, onSuccess, user }) => {
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!comment.trim()) {
            toast.error("Please enter a comment");
            return;
        }

        setIsSubmitting(true);
        try {
            await axios.post(`/api/products/${item.product}/reviews`, {
                rating,
                comment
            }, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            toast.success("Review submitted! Thank you.");
            onSuccess();
            onClose();
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to submit review");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-300">
                <div className="p-8">
                    <div className="flex justify-between items-start mb-6">
                        <div>
                            <h3 className="text-2xl font-bold text-slate-900">Write a Review</h3>
                            <p className="text-slate-500 mt-1">Found happiness with {item.name}?</p>
                        </div>
                        <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-2 hover:bg-slate-100 rounded-full transition-colors">&times;</button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-3">Rating</label>
                            <div className="flex gap-2">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                        key={star}
                                        type="button"
                                        onClick={() => setRating(star)}
                                        className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${rating >= star
                                            ? 'bg-amber-50 text-amber-500 shadow-sm border border-amber-100'
                                            : 'bg-slate-50 text-slate-300 border border-slate-100'
                                            }`}
                                    >
                                        <Star size={20} fill={rating >= star ? 'currentColor' : 'none'} />
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-3">Your Message</label>
                            <textarea
                                value={comment}
                                onChange={(e) => setComment(e.target.value)}
                                className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all min-h-[120px]"
                                placeholder="What did you think of this item? Your feedback helps others find the perfect gift."
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full py-4 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl font-bold shadow-lg shadow-slate-900/10 transition-all active:scale-[0.98] disabled:opacity-70"
                        >
                            {isSubmitting ? 'Submitting...' : 'Post Review'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

/**
 * UserOrders Component
 * Enables viewing of the user's past and current orders. 
 * Allows users to view order details, download receipts as PDF, cancel pending orders, 
 * and leave reviews for delivered items.
 */
const UserOrders = () => {
    const { user } = useContext(AuthContext);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [isDownloading, setIsDownloading] = useState(false);
    const [reviewItem, setReviewItem] = useState(null);
    const [reviewedProductIds, setReviewedProductIds] = useState([]);

    // Using a separate ref exclusively for capturing the receipt content
    const receiptRef = useRef(null);

    const fetchOrders = async () => {
        try {
            if (!user?.token) return;

            // Parallel fetch for efficiency
            const [ordersRes, reviewedRes] = await Promise.all([
                axios.get('/api/orders/myorders', {
                    headers: { Authorization: `Bearer ${user.token}` }
                }),
                axios.get('/api/products/reviewed/all', {
                    headers: { Authorization: `Bearer ${user.token}` }
                })
            ]);

            setOrders(ordersRes.data.data);
            setReviewedProductIds(reviewedRes.data.data);

            // Update selectedOrder if it was already showing a specific order
            if (selectedOrder) {
                const refreshedOrder = ordersRes.data.data.find(o => o._id === selectedOrder._id);
                if (refreshedOrder) setSelectedOrder(refreshedOrder);
            }
        } catch (error) {
            console.error("Error fetching data:", error);
            toast.error("Failed to load your orders");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user) {
            fetchOrders();
        }
    }, [user]);

    const downloadPDF = async () => {
        if (!receiptRef.current || !selectedOrder) return;

        setIsDownloading(true);
        const loadingToast = toast.loading('Generating PDF...');

        try {
            const input = receiptRef.current;
            const imgData = await htmlToImage.toPng(input, {
                quality: 1.0,
                pixelRatio: 2,
                backgroundColor: '#ffffff'
            });

            const pdf = new jsPDF('p', 'mm', 'a4');
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (input.offsetHeight * pdfWidth) / input.offsetWidth;

            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            pdf.save(`HappyMoments_Order_${selectedOrder._id}.pdf`);

            toast.success('Receipt downloaded successfully!', { id: loadingToast });
        } catch (error) {
            console.error('Error generating PDF:', error);
            toast.error('Failed to download receipt.', { id: loadingToast });
        } finally {
            setIsDownloading(false);
        }
    };

    const handleCancelOrder = async (orderId) => {
        if (!window.confirm("Are you sure you want to cancel this order? This action cannot be undone.")) return;

        try {
            const config = {
                headers: { Authorization: `Bearer ${user.token}` }
            };
            await axios.put(`/api/orders/${orderId}/cancel`, {}, config);
            toast.success("Order cancelled successfully");
            fetchOrders();
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to cancel order");
        }
    };

    const StatusBadge = ({ status }) => {
        switch (status) {
            case 'Pending':
                return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-700 flex items-center gap-1"><Clock size={12} /> Pending</span>;
            case 'Processing':
                return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700 flex items-center gap-1"><Package size={12} /> Processing</span>;
            case 'Shipped':
                return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-700 flex items-center gap-1"><Truck size={12} /> Shipped</span>;
            case 'Delivered':
                return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700 flex items-center gap-1"><CheckCircle size={12} /> Delivered</span>;
            case 'Cancelled':
                return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700 flex items-center gap-1"><XCircle size={12} /> Cancelled</span>;
            default:
                return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">{status}</span>;
        }
    };

    if (loading) {
        return (
            <div className="bg-white rounded-3xl p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 h-full flex justify-center items-center min-h-[400px]">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-rose-500"></div>
            </div>
        );
    }

    // Detailed Order View
    if (selectedOrder) {
        return (
            <div className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 h-full flex flex-col relative overflow-hidden">
                {reviewItem && (
                    <ReviewModal
                        item={reviewItem}
                        orderId={selectedOrder._id}
                        user={user}
                        onClose={() => setReviewItem(null)}
                        onSuccess={fetchOrders}
                    />
                )}
                {/* Header Actions */}
                <div className="p-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white/80 backdrop-blur-md z-10">
                    <button
                        onClick={() => setSelectedOrder(null)}
                        className="text-slate-500 hover:text-slate-800 font-medium text-sm flex items-center gap-1 transition-colors"
                    >
                        &larr; Back to Orders
                    </button>
                    <div className="flex items-center gap-3">
                        {(selectedOrder.status === 'Pending' || selectedOrder.status === 'Processing') && (
                            <button
                                onClick={() => handleCancelOrder(selectedOrder._id)}
                                className="flex items-center gap-2 px-4 py-2 bg-rose-50 hover:bg-rose-500 text-rose-600 hover:text-white rounded-lg font-bold text-sm transition-all border border-rose-100 hover:border-rose-500 shadow-sm active:scale-95"
                            >
                                <XCircle size={16} />
                                Cancel Order
                            </button>
                        )}
                        <button
                            onClick={downloadPDF}
                            disabled={isDownloading}
                            className="flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-medium text-sm transition-colors shadow-sm disabled:opacity-70"
                        >
                            <Download size={16} />
                            {isDownloading ? 'Generating...' : 'Download Receipt'}
                        </button>
                    </div>
                </div>

                {/* Wrapper for scrollable content */}
                <div className="overflow-y-auto w-full p-8 flex-1 custom-scrollbar">
                    {/* Elements to capture for PDF */}
                    <div ref={receiptRef} className="bg-white max-w-3xl mx-auto border border-slate-200 rounded-2xl p-10 shadow-sm relative">

                        {/* Receipt Header */}
                        <div className="flex justify-between items-start border-b border-slate-100 pb-8 mb-8">
                            <div>
                                <div className="flex items-center gap-3 mb-6">
                                    <img src={logo} alt="HappyMoments" className="w-10 h-10 rounded-xl object-contain shadow-sm border border-slate-50" />
                                    <span className="text-2xl font-bold tracking-tight text-slate-900">HappyMoments</span>
                                </div>
                                <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">Order Receipt</h2>
                                <p className="text-sm font-mono text-slate-500 mt-2 bg-slate-50 inline-block px-3 py-1 rounded-md border border-slate-100">
                                    #{selectedOrder._id}
                                </p>
                            </div>
                            <div className="text-right">
                                <StatusBadge status={selectedOrder.status} />
                                <div className="mt-4 text-slate-500 text-sm space-y-1">
                                    <p className="flex items-center justify-end gap-2"><Calendar size={14} /> {new Date(selectedOrder.createdAt).toLocaleDateString()}</p>
                                    <p className="flex items-center justify-end gap-2"><Clock size={14} /> {new Date(selectedOrder.createdAt).toLocaleTimeString()}</p>
                                </div>
                            </div>
                        </div>

                        {/* Customer & Payment Info */}
                        <div className="grid grid-cols-2 gap-10 border-b border-slate-100 pb-8 mb-8">
                            <div>
                                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Shipping Address</h3>
                                <p className="font-bold text-slate-800 text-lg mb-1">{user?.name}</p>
                                <p className="text-slate-600 leading-relaxed text-sm">
                                    {selectedOrder.shippingAddress.address}<br />
                                    {selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.postalCode}<br />
                                    {selectedOrder.shippingAddress.country}
                                </p>
                            </div>
                            <div className="text-right">
                                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Payment Information</h3>
                                <div className="inline-flex items-center gap-2 bg-slate-50 px-4 py-2 border border-slate-100 rounded-lg">
                                    <CreditCard size={18} className="text-slate-500" />
                                    <span className="font-semibold text-slate-700">{selectedOrder.paymentMethodType}</span>
                                </div>
                                <p className="text-sm text-slate-500 mt-3 font-medium">Status: <span className={selectedOrder.isPaid ? 'text-emerald-600' : 'text-amber-600'}>{selectedOrder.isPaid ? 'Paid' : 'Unpaid'}</span></p>
                            </div>
                        </div>

                        {/* Order Items Table */}
                        <div className="mb-8">
                            <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                                <Package size={20} className="text-slate-400" /> Items Summary
                            </h3>
                            <div className="rounded-xl border border-slate-200 overflow-hidden">
                                <table className="w-full text-left border-collapse">
                                    <thead className="bg-slate-50 border-b border-slate-200">
                                        <tr>
                                            <th className="py-4 px-6 font-bold text-slate-700 text-sm">Item Details</th>
                                            <th className="py-2 px-6 font-bold text-slate-700 text-sm text-right">Action</th>
                                            <th className="py-4 px-6 font-bold text-slate-700 text-sm w-24 text-center">Qty</th>
                                            <th className="py-4 px-6 font-bold text-slate-700 text-sm text-right">Price</th>
                                            <th className="py-4 px-6 font-bold text-slate-700 text-sm text-right">Total</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {selectedOrder.orderItems.map((item, index) => (
                                            <tr key={index} className="hover:bg-slate-50/50 transition-colors">
                                                <td className="py-5 px-6">
                                                    <div className="flex items-center gap-4">
                                                        {item.image && (
                                                            <div className="w-12 h-12 rounded-lg bg-slate-100 flex-shrink-0 overflow-hidden border border-slate-200">
                                                                <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                                            </div>
                                                        )}
                                                        <div>
                                                            <p className="font-bold text-slate-800">{item.name}</p>
                                                            {item.category && <p className="text-xs text-slate-500 mt-0.5">{item.category}</p>}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="py-5 px-6 text-right">
                                                    {selectedOrder.status === 'Delivered' ? (
                                                        item.product ? (
                                                            reviewedProductIds.includes(item.product) ? (
                                                                <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-100 flex items-center gap-1.5 ml-auto">
                                                                    <CheckCircle size={12} /> Reviewed
                                                                </span>
                                                            ) : (
                                                                <button
                                                                    onClick={() => setReviewItem(item)}
                                                                    className="text-xs font-bold text-rose-500 hover:text-white bg-rose-50 hover:bg-rose-500 px-3 py-1.5 rounded-lg transition-all border border-rose-100 hover:border-rose-500 flex items-center gap-1 ml-auto shadow-sm active:scale-95"
                                                                >
                                                                    <Star size={12} fill="currentColor" /> Review Item
                                                                </button>
                                                            )
                                                        ) : (
                                                            <div className="group relative inline-block">
                                                                <span className="text-[10px] text-slate-400 font-medium italic cursor-help bg-slate-50 px-2 py-1 rounded border border-dashed border-slate-200">
                                                                    Legacy Order
                                                                </span>
                                                                <div className="absolute bottom-full right-0 mb-2 w-48 p-2 bg-slate-800 text-white text-[10px] rounded shadow-xl opacity-0 group-hover:opacity-100 transition-opacity z-20 pointer-events-none">
                                                                    This order was placed before reviews were enabled.
                                                                </div>
                                                            </div>
                                                        )
                                                    ) : (
                                                        <span className="text-xs text-slate-300">—</span>
                                                    )}
                                                </td>
                                                <td className="py-5 px-6 text-slate-700 font-semibold text-center">{item.quantity}</td>
                                                <td className="py-5 px-6 text-slate-600 text-right font-medium text-sm">Rs. {Number(item.price).toFixed(2)}</td>
                                                <td className="py-5 px-6 font-bold text-slate-800 text-right">
                                                    Rs. {(Number(item.price) * Number(item.quantity)).toFixed(2)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Financial Totals */}
                        <div className="flex justify-end">
                            <div className="w-1/2 min-w-[300px] space-y-4">
                                <div className="flex justify-between text-slate-600 text-sm font-medium">
                                    <span>Subtotal</span>
                                    <span>Rs. {(selectedOrder.totalPrice - selectedOrder.taxPrice - selectedOrder.shippingPrice + selectedOrder.discountPrice).toFixed(2)}</span>
                                </div>
                                {selectedOrder.discountPrice > 0 && (
                                    <div className="flex justify-between text-emerald-600 text-sm font-semibold">
                                        <span>Discount</span>
                                        <span>- Rs. {selectedOrder.discountPrice.toFixed(2)}</span>
                                    </div>
                                )}
                                <div className="flex justify-between text-slate-600 text-sm font-medium">
                                    <span>Shipping</span>
                                    <span>{selectedOrder.shippingPrice === 0 ? 'Free' : `Rs. ${selectedOrder.shippingPrice.toFixed(2)}`}</span>
                                </div>
                                <div className="flex justify-between text-slate-600 text-sm font-medium pb-4 border-b border-slate-100">
                                    <span>Tax</span>
                                    <span>Rs. {selectedOrder.taxPrice.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between font-black text-2xl text-slate-900 pt-2">
                                    <span>Total</span>
                                    <span className="text-rose-600">Rs. {selectedOrder.totalPrice.toFixed(2)}</span>
                                </div>
                            </div>
                        </div>

                        {/* Footer Notes */}
                        <div className="mt-16 pt-8 border-t border-slate-100 text-center">
                            <h4 className="font-bold text-slate-800 mb-2">Thank you for your business!</h4>
                            <p className="text-sm text-slate-500">If you have any questions about this receipt, please contact support@happymoments.com</p>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // List View
    return (
        <div className="bg-white rounded-3xl p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 h-full flex flex-col">
            <div className="flex items-center justify-between mb-8">
                <h3 className="text-2xl font-bold text-slate-900 flex items-center gap-3 tracking-tight">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-rose-500 to-rose-400 flex items-center justify-center text-white shadow-lg shadow-rose-500/20">
                        <Package size={20} />
                    </div>
                    Order History
                </h3>
            </div>

            {orders.length === 0 ? (
                <div className="flex flex-col items-center justify-center flex-1 py-16 text-center bg-slate-50/50 rounded-2xl border border-slate-50 border-dashed">
                    <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mb-6 text-slate-300 shadow-sm border border-slate-100">
                        <Package size={40} />
                    </div>
                    <h4 className="text-xl font-bold text-slate-800 mb-3">No orders found</h4>
                    <p className="text-slate-500 max-w-sm leading-relaxed">Looks like you haven't placed any orders yet. Start shopping to bring happiness to your loved ones!</p>
                </div>
            ) : (
                <div className="space-y-4 flex-1 overflow-y-auto custom-scrollbar pr-2">
                    {orders.map(order => (
                        <div
                            key={order._id}
                            onClick={() => setSelectedOrder(order)}
                            className="group p-5 bg-white border border-slate-200 rounded-2xl hover:border-slate-300 hover:shadow-md cursor-pointer transition-all duration-200"
                        >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div className="space-y-2">
                                    <div className="flex items-center gap-3">
                                        <span className="font-mono text-sm font-semibold text-slate-900 bg-slate-100 px-2 py-1 rounded">#{order._id.substring(0, 8)}...</span>
                                        <StatusBadge status={order.status} />
                                        {order.status === 'Delivered' && (
                                            <span className="text-[10px] uppercase font-black text-rose-500 bg-rose-50 px-2.5 py-1 rounded-full border border-rose-100 flex items-center gap-1.5 animate-pulse shadow-sm">
                                                <Star size={12} fill="currentColor" /> Review Available — Click to view
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-6 text-sm text-slate-500 font-medium pt-1">
                                        <span className="flex items-center gap-1.5"><Calendar size={14} className="text-slate-400" /> {new Date(order.createdAt).toLocaleDateString()}</span>
                                        <span className="flex items-center gap-1.5"><Package size={14} className="text-slate-400" /> {order.orderItems.length} Items</span>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between sm:justify-end gap-6 sm:pl-6 sm:border-l border-slate-100">
                                    <div className="text-left sm:text-right">
                                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Total</p>
                                        <p className="font-black text-lg text-slate-900">Rs. {order.totalPrice.toFixed(2)}</p>
                                    </div>
                                    <div className="w-10 h-10 rounded-full bg-slate-50 group-hover:bg-slate-900 text-slate-400 group-hover:text-white flex items-center justify-center transition-colors">
                                        <ChevronRight size={20} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default UserOrders;
