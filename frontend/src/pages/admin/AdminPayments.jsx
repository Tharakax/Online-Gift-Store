import React, { useState, useEffect, useContext, useRef } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { jsPDF } from 'jspdf';
import * as htmlToImage from 'html-to-image';
import {
    CreditCard,
    Search,
    Download,
    Calendar,
    User,
    Hash,
    CheckCircle,
    ArrowUpRight,
    Filter,
    FileText
} from 'lucide-react';
import { AuthContext } from '../../context/AuthContext';
import logo from '../../assets/HappyMomentsicon.png';

/**
 * AdminPayments Component
 * Provides administrators with a detailed view of all verified financial transactions, 
 * including total revenue tracking and the ability to download payment receipts.
 */
const AdminPayments = () => {
    const { user } = useContext(AuthContext);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterMethod, setFilterMethod] = useState('All');
    const [isDownloading, setIsDownloading] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);

    const receiptRef = useRef(null);

    useEffect(() => {
        const fetchPayments = async () => {
            try {
                const { data } = await axios.get('/api/orders', {
                    headers: { Authorization: `Bearer ${user.token}` }
                });
                // Filter to show only paid orders or orders with transaction IDs
                const paidOrders = data.data.filter(order => order.isPaid || order.transactionId);
                setOrders(paidOrders);
            } catch (error) {
                console.error("Error fetching payments:", error);
                toast.error("Failed to load payment data");
            } finally {
                setLoading(false);
            }
        };

        if (user) fetchPayments();
    }, [user]);

    const downloadReceipt = async (order) => {
        // Set the order to be rendered in the hidden receipt component
        setSelectedOrder(order);

        // Wait for state update and rendering
        setTimeout(async () => {
            if (!receiptRef.current) return;

            setIsDownloading(true);
            const loadingToast = toast.loading('Generating Receipt...');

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
                pdf.save(`HappyMoments_Payment_${order.transactionId || order._id}.pdf`);

                toast.success('Receipt downloaded!', { id: loadingToast });
            } catch (error) {
                console.error('Error generating PDF:', error);
                toast.error('Failed to download receipt.', { id: loadingToast });
            } finally {
                setIsDownloading(false);
                setSelectedOrder(null);
            }
        }, 500);
    };

    const filteredPayments = orders.filter(payment => {
        const matchesSearch =
            payment.transactionId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            payment._id.toLowerCase().includes(searchTerm.toLowerCase()) ||
            payment.user?.name?.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesFilter = filterMethod === 'All' || payment.paymentMethodType === filterMethod;

        return matchesSearch && matchesFilter;
    });

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-600"></div>
            </div>
        );
    }

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 pb-10">
            {/* Header section with Stats */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Payments & Transactions</h1>
                    <p className="text-slate-500 mt-1">Manage and track all financial transactions across the platform.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full md:w-auto">
                    <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
                            <CreditCard size={20} />
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Net Received</p>
                            <p className="text-xl font-bold text-slate-900">
                                Rs. {orders.reduce((sum, o) => sum + (o.totalPrice - (o.refundAmount || 0)), 0).toLocaleString()}
                            </p>
                        </div>
                    </div>
                    <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-rose-50 flex items-center justify-center text-rose-600">
                            <ArrowUpRight size={20} className="rotate-180" />
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Refunded</p>
                            <p className="text-xl font-bold text-slate-900">
                                Rs. {orders.reduce((sum, o) => sum + (o.refundAmount || 0), 0).toLocaleString()}
                            </p>
                        </div>
                    </div>
                    <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                            <CheckCircle size={20} />
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Payments</p>
                            <p className="text-xl font-bold text-slate-900">{orders.length}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Filters and Search */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 mb-6">
                <div className="flex flex-col lg:flex-row gap-4">
                    <div className="relative flex-grow">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search by Transaction ID, Order ID, or Customer Name..."
                            className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="flex gap-3">
                        <div className="relative min-w-[180px]">
                            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                            <select
                                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 appearance-none cursor-pointer"
                                value={filterMethod}
                                onChange={(e) => setFilterMethod(e.target.value)}
                            >
                                <option value="All">All Methods</option>
                                <option value="Credit Card">Credit Card</option>
                                <option value="Cash on Delivery">Cash on Delivery</option>
                            </select>
                        </div>
                    </div>
                </div>
            </div>

            {/* Transaction Table */}
            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-100">
                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Transaction ID</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Customer</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Method</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Date</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Amount</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Refunded</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {filteredPayments.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="px-6 py-20 text-center">
                                        <div className="flex flex-col items-center">
                                            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 mb-4">
                                                <CreditCard size={32} />
                                            </div>
                                            <p className="text-slate-500">No matching transactions found</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                filteredPayments.map((payment) => (
                                    <tr key={payment._id} className="hover:bg-slate-50/50 transition-colors group">
                                        <td className="px-6 py-5">
                                            <div className="flex items-center gap-2">
                                                <Hash size={14} className="text-slate-400" />
                                                <span className="font-mono text-sm font-semibold text-slate-700">
                                                    {payment.transactionId || `ORD-${payment._id.substring(0, 8)}`}
                                                </span>
                                            </div>
                                            <p className="text-[10px] text-slate-400 mt-1 uppercase font-bold tracking-widest">Order ID: {payment._id.substring(0, 10)}...</p>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-rose-50 flex items-center justify-center text-rose-600 font-bold text-xs">
                                                    {payment.user?.name?.charAt(0) || 'U'}
                                                </div>
                                                <span className="font-semibold text-slate-700">{payment.user?.name || 'Guest'}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${payment.paymentMethodType === 'Credit Card'
                                                    ? 'bg-blue-50 text-blue-600'
                                                    : 'bg-amber-50 text-amber-600'
                                                }`}>
                                                {payment.paymentMethodType === 'Credit Card' ? <CreditCard size={12} /> : <FileText size={12} />}
                                                {payment.paymentMethodType}
                                            </span>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="flex items-center gap-2 text-slate-500 text-sm">
                                                <Calendar size={14} />
                                                {new Date(payment.createdAt).toLocaleDateString()}
                                            </div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <span className="text-lg font-bold text-slate-900">
                                                Rs. {payment.totalPrice.toLocaleString()}
                                            </span>
                                        </td>
                                        <td className="px-6 py-5 text-center">
                                            {payment.refundAmount > 0 ? (
                                                <span className="px-3 py-1 bg-rose-50 text-rose-600 rounded-full text-xs font-bold">
                                                    Rs. {payment.refundAmount.toLocaleString()}
                                                </span>
                                            ) : (
                                                <span className="text-slate-300 text-xs">—</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-5 text-right">
                                            <button
                                                onClick={() => downloadReceipt(payment)}
                                                disabled={isDownloading && selectedOrder?._id === payment._id}
                                                className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-sm font-semibold transition-all shadow-sm hover:shadow-md disabled:opacity-50"
                                            >
                                                <Download size={16} />
                                                <span>{isDownloading && selectedOrder?._id === payment._id ? '...' : 'Receipt'}</span>
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Hidden Receipt Component for generation */}
            <div className="fixed -left-[2000px] top-0 overflow-hidden">
                {selectedOrder && (
                    <div ref={receiptRef} className="bg-white w-[800px] p-20 flex flex-col">
                        <div className="flex justify-between items-start border-b-2 border-slate-100 pb-10 mb-10">
                            <div>
                                <div className="flex items-center gap-4 mb-6">
                                    <img src={logo} alt="HappyMoments" className="w-12 h-12" />
                                    <span className="text-3xl font-black text-slate-900 tracking-tight">HappyMoments</span>
                                </div>
                                <h2 className="text-4xl font-black text-slate-800 uppercase tracking-tighter">Payment Receipt</h2>
                                <p className="text-lg font-mono text-slate-400 mt-2">
                                    Transaction: {selectedOrder.transactionId || selectedOrder._id}
                                </p>
                            </div>
                            <div className="text-right">
                                <div className="bg-emerald-500 text-white px-6 py-2 rounded-full font-black text-sm uppercase tracking-widest inline-block shadow-lg">
                                    Payment Verified
                                </div>
                                <div className="mt-6 text-slate-400 font-bold space-y-1">
                                    <p>{new Date(selectedOrder.createdAt).toLocaleDateString()}</p>
                                    <p>{new Date(selectedOrder.createdAt).toLocaleTimeString()}</p>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-16 mb-12">
                            <div>
                                <h3 className="text-xs font-black text-slate-300 uppercase tracking-[0.2em] mb-4">Customer Details</h3>
                                <p className="text-xl font-black text-slate-800 mb-2">{selectedOrder.user?.name}</p>
                                <p className="text-slate-500 leading-relaxed font-bold">
                                    {selectedOrder.shippingAddress.address}<br />
                                    {selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.postalCode}<br />
                                    {selectedOrder.shippingAddress.country}
                                </p>
                            </div>
                            <div className="text-right">
                                <h3 className="text-xs font-black text-slate-300 uppercase tracking-[0.2em] mb-4">Payment Summary</h3>
                                <div className="space-y-2">
                                    <p className="text-slate-500 font-bold">Method: <span className="text-slate-800">{selectedOrder.paymentMethodType}</span></p>
                                    <p className="text-slate-500 font-bold">Status: <span className={selectedOrder.refundAmount > 0 ? "text-rose-500" : "text-emerald-500"}>{selectedOrder.refundAmount > 0 ? "REFUNDED" : "PAID"}</span></p>
                                    <div className="mt-4">
                                        <p className={`text-4xl font-black ${selectedOrder.refundAmount > 0 ? "text-slate-400 line-through" : "text-slate-900"}`}>Rs. {selectedOrder.totalPrice.toFixed(2)}</p>
                                        {selectedOrder.refundAmount > 0 && (
                                            <div className="mt-2 text-rose-600">
                                                <p className="text-sm font-bold uppercase tracking-widest">Refunded Amount</p>
                                                <p className="text-2xl font-black">- Rs. {selectedOrder.refundAmount.toFixed(2)}</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="border border-slate-100 rounded-3xl overflow-hidden mb-12">
                            <table className="w-full">
                                <thead className="bg-slate-50">
                                    <tr>
                                        <th className="py-6 px-8 text-left text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">Description</th>
                                        <th className="py-6 px-8 text-center text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">Qty</th>
                                        <th className="py-6 px-8 text-right text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">Amount</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {selectedOrder.orderItems.map((item, id) => (
                                        <tr key={id}>
                                            <td className="py-6 px-8 font-black text-slate-800">{item.name}</td>
                                            <td className="py-6 px-8 text-center font-bold text-slate-500">{item.quantity}</td>
                                            <td className="py-6 px-8 text-right font-black text-slate-800">Rs. {(item.price * item.quantity).toFixed(2)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="mt-auto pt-16 border-t-2 border-slate-100 text-center">
                            <h4 className="text-xl font-black text-slate-900 mb-2 italic">Thank you for choosing HappyMoments!</h4>
                            <p className="text-slate-400 font-bold">Official Digital Payment Receipt • Non-Transferable</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminPayments;
