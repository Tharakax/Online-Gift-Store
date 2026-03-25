import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import {
    DollarSign,
    ShoppingBag,
    Package,
    Users,
    TrendingUp,
    TrendingDown,
    RefreshCw,
    Award,
    AlertCircle
} from 'lucide-react';
import toast from 'react-hot-toast';
import { AuthContext } from '../../context/AuthContext';

/**
 * AdminDashboard Component
 * Displays top-level key performance indicators (KPIs) for the store, such as 
 * total sales, orders, users, and top-selling/least-selling inventory items.
 */
const AdminDashboard = () => {
    const { user: currentUser } = useContext(AuthContext);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchStats = async () => {
        try {
            setLoading(true);
            const config = {
                headers: {
                    Authorization: `Bearer ${currentUser.token}`,
                },
            };
            const { data } = await axios.get('/api/admin/stats', config);
            setStats(data.data);
        } catch (err) {
            toast.error('Failed to load dashboard statistics');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (currentUser) {
            fetchStats();
        }
    }, [currentUser]);

    if (loading && !stats) {
        return (
            <div className="flex h-96 items-center justify-center">
                <div className="animate-spin h-8 w-8 border-b-2 border-rose-600 rounded-full"></div>
            </div>
        );
    }

    const statCards = [
        {
            label: 'Total Sales',
            value: `Rs.${stats?.totalSales?.toLocaleString() || 0}`,
            icon: DollarSign,
            color: 'text-emerald-600',
            bg: 'bg-emerald-50'
        },
        {
            label: 'Active Orders',
            value: stats?.totalOrders || 0,
            icon: ShoppingBag,
            color: 'text-blue-600',
            bg: 'bg-blue-50'
        },
        {
            label: 'Total Products',
            value: stats?.totalProducts || 0,
            icon: Package,
            color: 'text-amber-600',
            bg: 'bg-amber-50'
        },
        {
            label: 'Total Users',
            value: stats?.totalUsers || 0,
            icon: Users,
            color: 'text-indigo-600',
            bg: 'bg-indigo-50'
        },
    ];

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 pb-12">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Dashboard Overview</h1>
                    <p className="text-slate-500 mt-1">Real-time performance metrics and product insights.</p>
                </div>
                <button
                    onClick={fetchStats}
                    className="p-2.5 text-slate-500 hover:text-rose-600 bg-white hover:bg-rose-50 border border-slate-200 rounded-xl transition-all shadow-sm flex items-center gap-2 font-medium"
                >
                    <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
                    Refresh
                </button>
            </div>

            {/* Main Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                {statCards.map((card, i) => {
                    const Icon = card.icon;
                    return (
                        <div key={i} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm transition-hover hover:shadow-md cursor-default">
                            <div className="flex items-center justify-between mb-4">
                                <div className={`p-3 rounded-xl ${card.bg} ${card.color}`}>
                                    <Icon size={24} />
                                </div>
                                <div className="text-xs font-medium text-emerald-500 bg-emerald-50 px-2 py-1 rounded-md">
                                    Live
                                </div>
                            </div>
                            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">{card.label}</h3>
                            <div className="text-3xl font-black text-slate-800 mt-1">
                                {card.value}
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Top Selling Products */}
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden min-h-[500px] flex flex-col">
                    <div className="p-6 border-b border-slate-50 flex items-center justify-between bg-slate-50/30">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-amber-100 text-amber-600 rounded-lg">
                                <TrendingUp size={20} />
                            </div>
                            <h2 className="text-xl font-bold text-slate-800">Top Performing Products</h2>
                        </div>
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">By Quantity Sold</span>
                    </div>
                    <div className="p-4 flex-1">
                        {stats?.topProducts?.length > 0 ? (
                            <div className="space-y-4">
                                {stats.topProducts.map((product, idx) => (
                                    <div key={idx} className="group relative bg-white border border-slate-100 p-3 rounded-2xl hover:border-amber-200 hover:bg-amber-50/10 transition-all flex items-center gap-4">
                                        <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-slate-50 border border-slate-100 shrink-0 shadow-inner">
                                            {product.image ? (
                                                <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                            ) : (
                                                <Package className="w-full h-full p-4 text-slate-300" />
                                            )}
                                            <div className="absolute top-0 left-0 w-6 h-6 bg-amber-500 text-white flex items-center justify-center text-[10px] font-black rounded-br-lg shadow-sm">
                                                #{idx + 1}
                                            </div>
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h3 className="font-bold text-slate-900 group-hover:text-amber-700 transition-colors truncate">
                                                {product.name}
                                            </h3>
                                            <div className="flex items-center gap-2 mt-1">
                                                <span className="text-sm text-slate-500 font-medium">Sold:</span>
                                                <span className="text-sm font-black text-slate-800">{product.totalSold} units</span>
                                            </div>
                                        </div>
                                        <div className="pr-2">
                                            <Award size={24} className="text-amber-400 opacity-20 group-hover:opacity-100 group-hover:scale-110 transition-all" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center text-slate-400 opacity-50 space-y-3 py-12">
                                <Package size={48} />
                                <p className="font-medium tracking-tight">No sales data recorded yet.</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Least Selling Products */}
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden min-h-[500px] flex flex-col">
                    <div className="p-6 border-b border-slate-50 flex items-center justify-between bg-slate-50/30">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-rose-100 text-rose-600 rounded-lg">
                                <TrendingDown size={20} />
                            </div>
                            <h2 className="text-xl font-bold text-slate-800">Least Selling Items</h2>
                        </div>
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Inventory Health</span>
                    </div>
                    <div className="p-4 flex-1">
                        {stats?.leastProducts?.length > 0 ? (
                            <div className="space-y-4">
                                {stats.leastProducts.map((product, idx) => (
                                    <div key={idx} className="group relative bg-white border border-slate-100 p-3 rounded-2xl hover:border-rose-200 hover:bg-rose-50/10 transition-all flex items-center gap-4">
                                        <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-slate-50 border border-slate-100 shrink-0 shadow-inner">
                                            {product.image ? (
                                                <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                            ) : (
                                                <Package className="w-full h-full p-4 text-slate-300" />
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h3 className="font-bold text-slate-900 group-hover:text-rose-700 transition-colors truncate">
                                                {product.name}
                                            </h3>
                                            <div className="flex items-center gap-2 mt-1">
                                                <span className="text-sm text-slate-500 font-medium tracking-tight">Sold:</span>
                                                <span className={`text-sm font-black ${product.totalSold === 0 ? 'text-rose-600' : 'text-slate-800'}`}>
                                                    {product.totalSold} units
                                                </span>
                                            </div>
                                        </div>
                                        <div className="pr-2">
                                            {product.totalSold === 0 && (
                                                <AlertCircle size={20} className="text-rose-400 group-hover:scale-110 transition-all" />
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center text-slate-400 opacity-50 space-y-3 py-12">
                                <Package size={48} />
                                <p className="font-medium tracking-tight">No products found in inventory.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
