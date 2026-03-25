import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import {
    ShoppingBag,
    Eye,
    Truck,
    CheckCircle2,
    XCircle,
    Clock,
    RefreshCw,
    Search,
    Filter,
    CreditCard,
    ChevronRight,
    User
} from 'lucide-react';
import toast from 'react-hot-toast';
import { AuthContext } from '../../context/AuthContext';

/**
 * AdminOrders Component
 * Enables administrators to manage customer orders, track fulfillment stages, 
 * view detailed order receipts, and dynamically update order statuses.
 */
const AdminOrders = () => {
    const { user: currentUser } = useContext(AuthContext);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [filterStatus, setFilterStatus] = useState('All');
    const [searchTerm, setSearchTerm] = useState('');

    const fetchOrders = async () => {
        try {
            setLoading(true);
            const config = {
                headers: {
                    Authorization: `Bearer ${currentUser.token}`,
                },
            };
            const { data } = await axios.get('/api/orders', config);
            setOrders(data.data);
        } catch (err) {
            toast.error('Failed to load orders');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (currentUser) {
            fetchOrders();
        }
    }, [currentUser]);

    const updateStatus = async (id, newStatus) => {
        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${currentUser.token}`,
                },
            };
            await axios.put(`/api/orders/${id}/status`, { status: newStatus }, config);
            toast.success(`Order status updated to ${newStatus}`);

            // Update local state
            setOrders(prev => prev.map(o => o._id === id ? { ...o, status: newStatus } : o));
            if (selectedOrder?._id === id) {
                setSelectedOrder(prev => ({ ...prev, status: newStatus }));
            }
        } catch (err) {
            toast.error('Failed to update order status');
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'Pending': return <Clock size={16} className="text-amber-500" />;
            case 'Processing': return <RefreshCw size={16} className="text-blue-500 animate-spin-slow" />;
            case 'Shipped': return <Truck size={16} className="text-indigo-500" />;
            case 'Delivered': return <CheckCircle2 size={16} className="text-emerald-500" />;
            case 'Cancelled': return <XCircle size={16} className="text-rose-500" />;
            default: return null;
        }
    };

    const getStatusStyle = (status) => {
        switch (status) {
            case 'Pending': return 'bg-amber-50 text-amber-700 border-amber-100';
            case 'Processing': return 'bg-blue-50 text-blue-700 border-blue-100';
            case 'Shipped': return 'bg-indigo-50 text-indigo-700 border-indigo-100';
            case 'Delivered': return 'bg-emerald-50 text-emerald-700 border-emerald-100';
            case 'Cancelled': return 'bg-rose-50 text-rose-700 border-rose-100';
            default: return 'bg-slate-50 text-slate-700 border-slate-100';
        }
    };

    const filteredOrders = orders.filter(order => {
        const matchesStatus = filterStatus === 'All' || order.status === filterStatus;
        const matchesSearch =
            order._id.toLowerCase().includes(searchTerm.toLowerCase()) ||
            order.user?.name?.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesStatus && matchesSearch;
    });

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 pb-12">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Manage Orders</h1>
                    <p className="text-slate-500 mt-1">Review fulfillments, track shipments, and manage customer orders.</p>
                </div>
                <button
                    onClick={fetchOrders}
                    className="p-2.5 text-slate-500 hover:text-rose-600 bg-white hover:bg-rose-50 border border-slate-200 rounded-xl transition-all shadow-sm flex items-center gap-2 font-medium"
                >
                    <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
                    Refresh
                </button>
            </div>

            {/* Filters and Search */}
            <div className="flex flex-col md:flex-row gap-4 mb-8">
                <div className="flex-1 relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                    <input
                        type="text"
                        placeholder="Search by Order ID or Customer Name..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 rounded-2xl border border-slate-200 focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10 outline-none transition-all shadow-sm bg-white"
                    />
                </div>
                <div className="flex items-center gap-3 bg-white border border-slate-200 p-1.5 rounded-2xl shadow-sm">
                    <div className="pl-3 text-slate-400">
                        <Filter size={18} />
                    </div>
                    {['All', 'Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map(status => (
                        <button
                            key={status}
                            onClick={() => setFilterStatus(status)}
                            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${filterStatus === status
                                ? 'bg-rose-600 text-white shadow-lg shadow-rose-200'
                                : 'text-slate-500 hover:bg-slate-50'
                                }`}
                        >
                            {status}
                        </button>
                    ))}
                </div>
            </div>

            {/* Orders Table */}
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                {loading && orders.length === 0 ? (
                    <div className="p-20 flex justify-center">
                        <div className="animate-spin h-10 w-10 border-b-2 border-rose-600 rounded-full"></div>
                    </div>
                ) : filteredOrders.length === 0 ? (
                    <div className="p-20 flex flex-col items-center justify-center text-center">
                        <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center text-slate-400 mb-4">
                            <ShoppingBag size={40} />
                        </div>
                        <h3 className="text-xl font-bold text-slate-700 mb-2">No matching orders found</h3>
                        <p className="text-slate-500 max-w-sm">Try adjusting your filters or search terms.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/50 border-b border-slate-100 text-[11px] font-black uppercase tracking-widest text-slate-400">
                                    <th className="px-8 py-5">Order ID / Date</th>
                                    <th className="px-8 py-5">Customer</th>
                                    <th className="px-8 py-5">Items</th>
                                    <th className="px-8 py-5 text-right">Total</th>
                                    <th className="px-8 py-5 text-center">Status</th>
                                    <th className="px-8 py-5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {filteredOrders.map((order) => (
                                    <tr key={order._id} className="hover:bg-slate-50/30 transition-colors group">
                                        <td className="px-8 py-6">
                                            <div className="flex flex-col">
                                                <span className="font-mono text-xs font-bold text-rose-600">#{order._id.slice(-8).toUpperCase()}</span>
                                                <span className="text-xs text-slate-400 mt-1">
                                                    {new Date(order.createdAt).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold text-xs uppercase">
                                                    {order.user?.name?.charAt(0) || <User size={14} />}
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="font-bold text-slate-900 text-sm">{order.user?.name || 'Guest User'}</span>
                                                    <span className="text-[10px] text-slate-400 truncate max-w-[120px]">{order.shippingAddress?.city}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex -space-x-2">
                                                {order.orderItems?.slice(0, 3).map((item, i) => (
                                                    <div key={i} className="w-8 h-8 rounded-lg border-2 border-white bg-slate-100 overflow-hidden shadow-sm" title={item.name}>
                                                        <img src={item.image} alt="" className="w-full h-full object-cover" />
                                                    </div>
                                                ))}
                                                {order.orderItems?.length > 3 && (
                                                    <div className="w-8 h-8 rounded-lg border-2 border-white bg-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-500 shadow-sm">
                                                        +{order.orderItems.length - 3}
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            <span className="font-black text-slate-900">Rs.{order.totalPrice.toLocaleString()}</span>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex justify-center">
                                                <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider border ${getStatusStyle(order.status)}`}>
                                                    {getStatusIcon(order.status)}
                                                    {order.status}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    onClick={() => {
                                                        setSelectedOrder(order);
                                                        setShowDetailModal(true);
                                                    }}
                                                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                                                    title="View Details"
                                                >
                                                    <Eye size={18} />
                                                </button>
                                                <div className="relative group/status flex items-center">
                                                    <button
                                                        disabled={order.status === 'Delivered' || order.status === 'Cancelled'}
                                                        className={`p-2 rounded-xl transition-all ${order.status === 'Delivered' || order.status === 'Cancelled'
                                                                ? 'text-slate-200 cursor-not-allowed'
                                                                : 'text-slate-400 hover:text-indigo-600 hover:bg-indigo-50'
                                                            }`}
                                                        title={order.status === 'Delivered' || order.status === 'Cancelled' ? `Cannot change status of a ${order.status.toLowerCase()} order` : "Update Status"}
                                                    >
                                                        <RefreshCw size={18} />
                                                    </button>
                                                    {(order.status !== 'Delivered' && order.status !== 'Cancelled') && (
                                                        <div className="absolute right-0 top-full mt-2 hidden group-hover/status:flex flex-col bg-white border border-slate-100 rounded-2xl shadow-xl z-30 min-w-[160px] p-2 animate-in fade-in slide-in-from-top-2 duration-200">
                                                            <div className="px-3 py-2 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-50 mb-1">Update Status</div>
                                                            {['Processing', 'Shipped', 'Delivered', 'Cancelled'].map(status => (
                                                                <button
                                                                    key={status}
                                                                    onClick={() => updateStatus(order._id, status)}
                                                                    className={`w-full text-left px-3 py-2 text-xs font-bold rounded-lg transition-colors ${order.status === status
                                                                        ? 'bg-slate-50 text-slate-400 cursor-not-allowed'
                                                                        : 'text-slate-600 hover:bg-slate-50 hover:text-rose-600'
                                                                        }`}
                                                                    disabled={order.status === status}
                                                                >
                                                                    {status}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Order Detail Modal */}
            {showDetailModal && selectedOrder && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center animate-in fade-in duration-300">
                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowDetailModal(false)} />
                    <div className="relative bg-white w-full max-w-3xl max-h-[90vh] overflow-hidden rounded-[32px] shadow-2xl flex flex-col m-4 animate-in zoom-in-95 duration-300">
                        {/* Header */}
                        <div className="p-8 border-b border-slate-50 flex justify-between items-start bg-slate-50/20">
                            <div>
                                <div className="flex items-center gap-3 mb-2">
                                    <div className={`p-2 rounded-xl bg-white border border-slate-100 shadow-sm ${getStatusStyle(selectedOrder.status)}`}>
                                        {getStatusIcon(selectedOrder.status)}
                                    </div>
                                    <h2 className="text-2xl font-black text-slate-900">Order #{selectedOrder._id.slice(-8).toUpperCase()}</h2>
                                </div>
                                <div className="flex items-center gap-4 text-xs font-medium text-slate-400">
                                    <span className="flex items-center gap-1"><Clock size={12} /> {new Date(selectedOrder.createdAt).toLocaleString()}</span>
                                    <span className="flex items-center gap-1 pt-0.5">•</span>
                                    <span className="flex items-center gap-1 font-bold text-rose-500 uppercase tracking-widest">
                                        {selectedOrder.status}
                                    </span>
                                </div>
                            </div>
                            <button
                                onClick={() => setShowDetailModal(false)}
                                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-all"
                            >
                                <XCircle size={24} />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
                                {/* Customer Info */}
                                <div className="bg-slate-50/50 rounded-2xl p-6 border border-slate-100">
                                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                                        <User size={14} className="text-rose-500" />
                                        Customer Details
                                    </h3>
                                    <div className="space-y-4 text-sm">
                                        <div className="flex justify-between">
                                            <span className="text-slate-500">Name</span>
                                            <span className="font-bold text-slate-900">{selectedOrder.user?.name || 'Guest'}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-slate-500">Email</span>
                                            <span className="font-bold text-slate-900">{selectedOrder.user?.email || 'N/A'}</span>
                                        </div>
                                        <div className="pt-4 border-t border-slate-200/50">
                                            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                                                <Truck size={12} className="text-rose-500" />
                                                Shipping Address
                                            </h4>
                                            <div className="text-slate-900 font-medium leading-relaxed">
                                                {selectedOrder.shippingAddress?.address}<br />
                                                {selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.postalCode}<br />
                                                {selectedOrder.shippingAddress?.country}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Payment Info */}
                                <div className="bg-slate-50/50 rounded-2xl p-6 border border-slate-100">
                                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                                        <CreditCard size={14} className="text-rose-500" />
                                        Payment Status
                                    </h3>
                                    <div className="space-y-4 text-sm">
                                        <div className="flex justify-between">
                                            <span className="text-slate-500">Method</span>
                                            <span className="font-bold text-slate-900">{selectedOrder.paymentMethodType}</span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-slate-500">Status</span>
                                            {selectedOrder.isPaid ? (
                                                <span className="bg-emerald-500 text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider shadow-lg shadow-emerald-200">Paid</span>
                                            ) : (
                                                <span className="bg-rose-500 text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider shadow-lg shadow-rose-200">Unpaid</span>
                                            )}
                                        </div>
                                        {selectedOrder.isPaid && (
                                            <div className="flex justify-between pt-2">
                                                <span className="text-slate-500">Paid At</span>
                                                <span className="font-bold text-slate-900">{new Date(selectedOrder.paidAt).toLocaleString()}</span>
                                            </div>
                                        )}
                                        <div className="pt-4 border-t border-slate-200/50">
                                            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                                                Summary
                                            </h4>
                                            <div className="space-y-2">
                                                <div className="flex justify-between text-slate-500">
                                                    <span>Tax</span>
                                                    <span>Rs.{selectedOrder.taxPrice.toLocaleString()}</span>
                                                </div>
                                                <div className="flex justify-between text-slate-500">
                                                    <span>Shipping</span>
                                                    <span>Rs.{selectedOrder.shippingPrice.toLocaleString()}</span>
                                                </div>
                                                <div className="flex justify-between font-black text-xl text-slate-900 pt-2 border-t border-slate-200/50 mt-2">
                                                    <span>Total</span>
                                                    <span className="text-rose-600">Rs.{selectedOrder.totalPrice.toLocaleString()}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Order Items */}
                            <div>
                                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                                    <ShoppingBag size={14} className="text-rose-500" />
                                    Order Items ({selectedOrder.orderItems.length})
                                </h3>
                                <div className="space-y-3">
                                    {selectedOrder.orderItems.map((item, idx) => (
                                        <div key={idx} className="flex items-center gap-4 bg-white border border-slate-100 p-3 rounded-2xl hover:bg-slate-50 transition-all">
                                            <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-50 border border-slate-100 flex-shrink-0">
                                                <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                            </div>
                                            <div className="flex-1">
                                                <h4 className="font-bold text-slate-900 line-clamp-1">{item.name}</h4>
                                                <div className="text-xs text-rose-500 font-bold mt-1 uppercase tracking-widest">{item.category}</div>
                                            </div>
                                            <div className="text-right">
                                                <div className="text-xs font-black text-slate-400">QTY: {item.quantity}</div>
                                                <div className="font-bold text-slate-900 mt-1">Rs.{(item.price * item.quantity).toLocaleString()}</div>
                                            </div>
                                            <ChevronRight className="text-slate-200" size={16} />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Footer Actions */}
                        <div className="p-8 border-t border-slate-50 bg-slate-50/30 flex justify-between items-center">
                            <div className="flex gap-2">
                                {['Processing', 'Shipped', 'Delivered'].map(st => (
                                    <button
                                        key={st}
                                        onClick={() => updateStatus(selectedOrder._id, st)}
                                        disabled={selectedOrder.status === st}
                                        className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all active:scale-95 disabled:opacity-50 disabled:active:scale-100 ${selectedOrder.status === st
                                            ? 'bg-slate-200 text-slate-500 border border-slate-300'
                                            : 'bg-white text-rose-600 border border-rose-200 hover:bg-rose-600 hover:text-white hover:border-rose-600'
                                            }`}
                                    >
                                        Mark as {st}
                                    </button>
                                ))}
                            </div>
                            <button
                                onClick={() => setShowDetailModal(false)}
                                className="px-6 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 active:scale-95"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminOrders;
