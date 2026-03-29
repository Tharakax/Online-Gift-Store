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
    Hash,
    CheckCircle,
    ArrowDownLeft,
    ArrowUpRight,
    Filter,
    FileText,
    Receipt,
    XCircle
} from 'lucide-react';
import { AuthContext } from '../../context/AuthContext';
import logo from '../../assets/HappyMomentsicon.png';

/**
 * UserTransactions Component
 * Allows users to view their financial transaction history, including payments and refunds.
 */
const UserTransactions = () => {
    const { user } = useContext(AuthContext);
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState('All');
    const [isDownloading, setIsDownloading] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);

    const receiptRef = useRef(null);

    const fetchTransactions = async () => {
        try {
            const { data } = await axios.get('/api/orders/myorders', {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            // Show orders that are paid or cancelled (refunded)
            const filtered = data.data.filter(order => order.isPaid || order.status === 'Cancelled');
            setTransactions(filtered);
        } catch (error) {
            console.error("Error fetching transactions:", error);
            toast.error("Failed to load transaction history");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user) fetchTransactions();
    }, [user]);

    const downloadReceipt = async (order) => {
        setSelectedOrder(order);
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
                pdf.save(`HappyMoments_${order.isRefunded ? 'Refund' : 'Payment'}_${order.transactionId || order._id.substring(0, 8)}.pdf`);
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

    // Process orders into individual transaction records
    const processedTransactions = transactions.flatMap(order => {
        const records = [];
        
        // Add Payment record if order is paid
        if (order.isPaid) {
            records.push({
                ...order,
                id: `PAY-${order._id}`,
                type: 'Payment',
                date: order.paidAt || order.createdAt,
                amount: order.totalPrice
            });
        }
        
        // Add Refund record if order is cancelled and was paid
        if (order.status === 'Cancelled' && order.isPaid) {
            records.push({
                ...order,
                id: `REF-${order._id}`,
                type: 'Refund',
                date: order.refundedAt || order.updatedAt,
                amount: -order.totalPrice
            });
        }
        
        return records;
    }).sort((a, b) => new Date(b.date) - new Date(a.date));

    const filteredTransactions = processedTransactions.filter(tx => {
        const matchesSearch =
            tx.transactionId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            tx._id.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesFilter = 
            filterType === 'All' || 
            (filterType === 'Payment' && tx.type === 'Payment') ||
            (filterType === 'Refund' && tx.type === 'Refund');

        return matchesSearch && matchesFilter;
    });

    if (loading) {
        return (
            <div className="bg-white rounded-3xl p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 h-full flex justify-center items-center min-h-[400px]">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-rose-500"></div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-3xl p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 h-full flex flex-col">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                <div>
                    <h3 className="text-2xl font-bold text-slate-900 flex items-center gap-3 tracking-tight">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-rose-500 to-rose-400 flex items-center justify-center text-white shadow-lg shadow-rose-500/20">
                            <Receipt size={20} />
                        </div>
                        Transaction History
                    </h3>
                    <p className="text-slate-500 mt-1 text-sm">View and download your payment and refund receipts.</p>
                </div>

                <div className="flex flex-wrap gap-3 w-full md:w-auto">
                    <div className="relative flex-grow md:w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                        <input
                            type="text"
                            placeholder="Search transactions..."
                            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <select
                        className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value)}
                    >
                        <option value="All">All Transactions</option>
                        <option value="Payment">Payments Only</option>
                        <option value="Refund">Refunds Only</option>
                    </select>
                </div>
            </div>

            {filteredTransactions.length === 0 ? (
                <div className="flex flex-col items-center justify-center flex-1 py-16 text-center bg-slate-50/50 rounded-2xl border border-slate-50 border-dashed">
                    <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mb-6 text-slate-300 shadow-sm border border-slate-100">
                        <Receipt size={32} />
                    </div>
                    <h4 className="text-xl font-bold text-slate-800 mb-2">No transactions found</h4>
                    <p className="text-slate-500 max-w-sm text-sm">You don't have any payment or refund records yet.</p>
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-slate-100">
                                <th className="px-4 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Type</th>
                                <th className="px-4 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Transaction ID</th>
                                <th className="px-4 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Date</th>
                                <th className="px-4 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Amount</th>
                                <th className="px-4 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {filteredTransactions.map((tx) => {
                                const isRefund = tx.type === 'Refund';
                                return (
                                    <tr key={tx.id} className="group hover:bg-slate-50/50 transition-colors">
                                        <td className="px-4 py-5">
                                            {isRefund ? (
                                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold bg-amber-50 text-amber-600 border border-amber-100">
                                                    <ArrowDownLeft size={12} /> REFUND
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-100">
                                                    <ArrowUpRight size={12} /> PAYMENT
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-4 py-5 font-mono text-sm font-semibold text-slate-600">
                                            {tx.transactionId || `ORD-${tx._id.substring(0, 8)}`}
                                        </td>
                                        <td className="px-4 py-5 text-sm text-slate-500 font-medium">
                                            {new Date(tx.date).toLocaleDateString()}
                                        </td>
                                        <td className="px-4 py-5">
                                            <span className={`text-sm font-bold ${isRefund ? 'text-amber-600' : 'text-slate-900'}`}>
                                                {isRefund ? '-' : ''}Rs. {tx.totalPrice.toFixed(2)}
                                            </span>
                                        </td>
                                        <td className="px-4 py-5 text-right">
                                            <button
                                                onClick={() => downloadReceipt(tx)}
                                                disabled={isDownloading && selectedOrder?._id === tx._id}
                                                className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all disabled:opacity-50"
                                                title="Download Receipt"
                                            >
                                                <Download size={18} />
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Hidden Receipt for PDF generation */}
            <div className="fixed -left-[2000px] top-0 overflow-hidden">
                {selectedOrder && (
                    <div ref={receiptRef} className="bg-white w-[800px] p-20 flex flex-col">
                        <div className="flex justify-between items-start border-b-2 border-slate-100 pb-10 mb-10">
                            <div>
                                <div className="flex items-center gap-4 mb-6">
                                    <img src={logo} alt="HappyMoments" className="w-12 h-12" />
                                    <span className="text-3xl font-black text-slate-900 tracking-tight">HappyMoments</span>
                                </div>
                                <h2 className="text-4xl font-black text-slate-800 uppercase tracking-tighter">
                                    {selectedOrder.type === 'Refund' ? 'Refund Receipt' : 'Payment Receipt'}
                                </h2>
                                <p className="text-lg font-mono text-slate-400 mt-2">
                                    ID: {selectedOrder.transactionId || selectedOrder._id}
                                </p>
                            </div>
                            <div className="text-right">
                                <div className={`px-6 py-2 rounded-full font-black text-sm uppercase tracking-widest inline-block shadow-lg ${
                                    selectedOrder.status === 'Cancelled' ? 'bg-amber-500 text-white' : 'bg-emerald-500 text-white'
                                }`}>
                                    {selectedOrder.type === 'Refund' ? 'Refunded' : 'Paid'}
                                </div>
                                <div className="mt-6 text-slate-400 font-bold space-y-1">
                                    <p>{new Date(selectedOrder.updatedAt).toLocaleDateString()}</p>
                                    <p>{new Date(selectedOrder.updatedAt).toLocaleTimeString()}</p>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-16 mb-12">
                            <div>
                                <h3 className="text-xs font-black text-slate-300 uppercase tracking-[0.2em] mb-4">Customer Details</h3>
                                <p className="text-xl font-black text-slate-800 mb-2">{user?.name}</p>
                                <p className="text-slate-500 font-bold">Account: {user?.email}</p>
                            </div>
                            <div className="text-right">
                                <h3 className="text-xs font-black text-slate-300 uppercase tracking-[0.2em] mb-4">Summary</h3>
                                <div className="space-y-2">
                                    <p className="text-slate-500 font-bold">Method: <span className="text-slate-800">{selectedOrder.paymentMethodType}</span></p>
                                    <p className="text-4xl font-black text-slate-900 mt-4">
                                        {selectedOrder.type === 'Refund' ? '-' : ''}Rs. {selectedOrder.totalPrice.toFixed(2)}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="border border-slate-100 rounded-3xl overflow-hidden mb-12">
                            <table className="w-full">
                                <thead className="bg-slate-50">
                                    <tr>
                                        <th className="py-6 px-8 text-left text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">Description</th>
                                        <th className="py-6 px-8 text-right text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">Amount</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {selectedOrder.orderItems.map((item, id) => (
                                        <tr key={id}>
                                            <td className="py-6 px-8 font-black text-slate-800">{item.name} x {item.quantity}</td>
                                            <td className="py-6 px-8 text-right font-black text-slate-800">
                                                {selectedOrder.type === 'Refund' ? '-' : ''}Rs. {(item.price * item.quantity).toFixed(2)}
                                            </td>
                                        </tr>
                                    ))}
                                    <tr className="bg-slate-50/50">
                                        <td className="py-6 px-8 font-black text-slate-500 uppercase text-xs tracking-widest">Tax & Shipping</td>
                                        <td className="py-6 px-8 text-right font-black text-slate-800">
                                            {selectedOrder.type === 'Refund' ? '-' : ''}Rs. {(selectedOrder.taxPrice + selectedOrder.shippingPrice).toFixed(2)}
                                        </td>
                                    </tr>
                                </tbody>
                                <tfoot>
                                    <tr className="bg-slate-900 text-white">
                                        <td className="py-6 px-8 font-black uppercase tracking-widest">Total {selectedOrder.type === 'Refund' ? 'Refund' : 'Amount'}</td>
                                        <td className="py-6 px-8 text-right font-black text-xl">
                                            {selectedOrder.type === 'Refund' ? '-' : ''}Rs. {selectedOrder.totalPrice.toFixed(2)}
                                        </td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>

                        <div className="mt-auto pt-16 border-t-2 border-slate-100 text-center">
                            <h4 className="text-xl font-black text-slate-900 mb-2 italic tracking-tight">HappyMoments Official Receipt</h4>
                            <p className="text-slate-400 font-bold">This is a system-generated document.</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default UserTransactions;
