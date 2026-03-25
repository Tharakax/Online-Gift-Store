import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { Layers, Save, AlertTriangle, CheckCircle2, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import { AuthContext } from '../../context/AuthContext';

/**
 * AdminStock Component
 * A specialized inventory management view that highlights low-stock items and 
 * provides a streamlined interface for quickly adjusting product quantities.
 */
const AdminStock = () => {
    const { user: currentUser } = useContext(AuthContext);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState(null);
    const [stockValues, setStockValues] = useState({});

    const fetchProducts = async () => {
        try {
            setLoading(true);
            const config = {
                headers: {
                    Authorization: `Bearer ${currentUser.token}`,
                },
            };
            const { data } = await axios.get('/api/products', config);
            setProducts(data.data);

            // Initialize local stock values for editing
            const initialStock = {};
            data.data.forEach(p => {
                initialStock[p._id] = p.stock;
            });
            setStockValues(initialStock);
        } catch (err) {
            toast.error('Failed to load products for stock management');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (currentUser) {
            fetchProducts();
        }
    }, [currentUser]);

    const handleStockChange = (id, value) => {
        setStockValues(prev => ({
            ...prev,
            [id]: value
        }));
    };

    const updateStock = async (id) => {
        setUpdatingId(id);
        try {
            const newStock = Number(stockValues[id]);
            if (isNaN(newStock) || newStock < 0) {
                toast.error('Please enter a valid stock amount');
                return;
            }

            const config = {
                headers: {
                    Authorization: `Bearer ${currentUser.token}`,
                },
            };
            await axios.put(`/api/products/${id}`, { stock: newStock }, config);
            toast.success('Stock updated successfully');

            // Update local products list to reflect change without full re-fetch
            setProducts(prev => prev.map(p => p._id === id ? { ...p, stock: newStock } : p));
        } catch (err) {
            toast.error(err.response?.data?.message || 'Error updating stock');
        } finally {
            setUpdatingId(null);
        }
    };

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 pb-12">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Inventory & Stock</h1>
                    <p className="text-slate-500 mt-1">Monitor and update product availability in real-time.</p>
                </div>
                <button
                    onClick={fetchProducts}
                    className="p-2.5 text-slate-500 hover:text-rose-600 bg-white hover:bg-rose-50 border border-slate-200 rounded-xl transition-all shadow-sm flex items-center gap-2 font-medium"
                >
                    <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
                    Refresh
                </button>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
                    <div className="w-12 h-12 bg-rose-50 rounded-xl flex items-center justify-center text-rose-600">
                        <Layers size={24} />
                    </div>
                    <div>
                        <div className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Total SKUs</div>
                        <div className="text-2xl font-bold text-slate-900">{products.length}</div>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
                    <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600">
                        <AlertTriangle size={24} />
                    </div>
                    <div>
                        <div className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Low Stock Items</div>
                        <div className="text-2xl font-bold text-slate-900">
                            {products.filter(p => p.stock < 10).length}
                        </div>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
                    <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600">
                        <CheckCircle2 size={24} />
                    </div>
                    <div>
                        <div className="text-sm font-semibold text-slate-400 uppercase tracking-wider">In Stock</div>
                        <div className="text-2xl font-bold text-slate-900">
                            {products.filter(p => p.stock >= 10).length}
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                {loading && products.length === 0 ? (
                    <div className="p-16 flex justify-center">
                        <div className="animate-spin h-8 w-8 border-b-2 border-rose-600 rounded-full"></div>
                    </div>
                ) : products.length === 0 ? (
                    <div className="p-16 flex flex-col items-center justify-center text-center">
                        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-400 mb-4">
                            <Layers size={32} />
                        </div>
                        <h3 className="text-xl font-bold text-slate-700 mb-2">Inventory is empty</h3>
                        <p className="text-slate-500 max-w-sm">No products found to manage stock levels.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-200">
                                    <th className="px-6 py-4 text-sm font-semibold text-slate-600">Product Info</th>
                                    <th className="px-6 py-4 text-sm font-semibold text-slate-600">Category</th>
                                    <th className="px-6 py-4 text-sm font-semibold text-slate-600">Status</th>
                                    <th className="px-6 py-4 text-sm font-semibold text-slate-600 w-48 text-right">Stock Quantity</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {products.map((product) => (
                                    <tr key={product._id} className={`hover:bg-slate-50/50 transition-colors ${product.stock < 10 ? 'bg-amber-50/20' : ''}`}>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 rounded-lg bg-slate-100 flex items-center justify-center overflow-hidden border border-slate-200 shrink-0">
                                                    {product.images?.[0] ? (
                                                        <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <span className="text-xs text-slate-400">No Img</span>
                                                    )}
                                                </div>
                                                <div>
                                                    <div className="font-semibold text-slate-900 line-clamp-1">{product.name}</div>
                                                    <div className="text-xs text-slate-500 font-mono tracking-tighter">ID: {product._id.slice(-8)}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-wrap gap-1">
                                                {Array.isArray(product.category) ? product.category.slice(0, 1).map((cat, idx) => (
                                                    <span key={idx} className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-600 border border-slate-200">
                                                        {cat}
                                                    </span>
                                                )) : (
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-600 border border-slate-200">
                                                        {product.category}
                                                    </span>
                                                )}
                                                {Array.isArray(product.category) && product.category.length > 1 && (
                                                    <span className="text-[10px] text-slate-400 font-bold">+{product.category.length - 1} more</span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            {product.stock < 10 ? (
                                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-rose-100 text-rose-700 border border-rose-200 animate-pulse">
                                                    <AlertTriangle size={12} />
                                                    Low Stock
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-100 text-emerald-700 border border-emerald-200">
                                                    <CheckCircle2 size={12} />
                                                    Optimal
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <input
                                                    type="number"
                                                    min="0"
                                                    step="1"
                                                    value={stockValues[product._id] ?? product.stock}
                                                    onChange={(e) => handleStockChange(product._id, e.target.value)}
                                                    className={`w-24 px-3 py-2 rounded-lg border outline-none transition-all text-center font-bold text-lg ${(stockValues[product._id] ?? product.stock) < 10
                                                        ? 'border-rose-200 focus:border-rose-500 bg-rose-50 text-rose-700'
                                                        : 'border-slate-200 focus:border-indigo-500 bg-slate-50 text-slate-700'
                                                        }`}
                                                />
                                                <button
                                                    onClick={() => updateStock(product._id)}
                                                    disabled={updatingId === product._id || (Number(stockValues[product._id]) === product.stock)}
                                                    className={`p-2 rounded-lg transition-all shadow-sm active:scale-95 disabled:opacity-50 disabled:active:scale-100 ${updatingId === product._id
                                                        ? 'bg-slate-100 text-slate-400'
                                                        : (Number(stockValues[product._id]) === product.stock)
                                                            ? 'bg-slate-50 text-slate-300 border border-slate-100'
                                                            : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-100'
                                                        }`}
                                                    title="Save Stock Level"
                                                >
                                                    {updatingId === product._id ? (
                                                        <RefreshCw size={20} className="animate-spin" />
                                                    ) : (
                                                        <Save size={20} />
                                                    )}
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminStock;
